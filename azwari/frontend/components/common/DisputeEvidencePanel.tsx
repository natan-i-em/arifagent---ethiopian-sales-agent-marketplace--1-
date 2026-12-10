'use client';

import React, { useState } from 'react';
import { AlertCircle, ExternalLink, FileUp, Loader2, MessageSquareText, Paperclip } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Dispute } from '../../types';
import { ordersApi } from '../../lib/api';

interface DisputeEvidencePanelProps {
  dispute: Dispute;
}

export const DisputeEvidencePanel: React.FC<DisputeEvidencePanelProps> = ({ dispute }) => {
  const { submitDisputeEvidence } = useApp();
  const [evidenceType, setEvidenceType] = useState<Dispute['evidence'][number]['evidenceType']>('note');
  const [content, setContent] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const isClosed = dispute.status === 'resolved' || dispute.status === 'dismissed';

  const handleUpload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file for the evidence attachment.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('Image must be 15 MB or smaller.');
      return;
    }
    setError('');
    setSuccess('');
    setUploading(true);
    try {
      const fileData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read the selected image.'));
        reader.onerror = () => reject(new Error('Could not read the selected image.'));
        reader.readAsDataURL(file);
      });
      const result = await ordersApi.uploadReceiptImage(fileData, file.name, dispute.orderNumber);
      if (result.imageUrl.startsWith('data:')) {
        throw new Error('Evidence storage is unavailable. Try again later or paste a secure image link.');
      }
      setAttachmentUrl(result.imageUrl);
      setSuccess('Image attached. Submit the evidence to add it to the case.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Could not upload the image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content.trim()) return;
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await submitDisputeEvidence(dispute.id, {
        evidenceType,
        content: content.trim(),
        ...(attachmentUrl.trim() ? { attachmentUrl: attachmentUrl.trim() } : {}),
      });
      setContent('');
      setAttachmentUrl('');
      setSuccess('Evidence added to the case history.');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not submit evidence.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white/80 p-4 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 text-slate-500" />
            Case evidence
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">Timestamped entries are retained in the audit history.</p>
        </div>
        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
          {dispute.evidence?.length || 0} items
        </span>
      </div>

      {dispute.evidence?.length ? (
        <ol className="space-y-3">
          {dispute.evidence.map((item) => (
            <li key={item.id} className="border-l-2 border-slate-200 pl-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500">
                <span className="font-semibold text-slate-700">{item.submittedByName}</span>
                <span className="capitalize">{item.submittedByRole}</span>
                <span>·</span>
                <span className="capitalize">{item.evidenceType.replace(/_/g, ' ')}</span>
                <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time>
              </div>
              <p className="text-xs text-slate-700 whitespace-pre-wrap mt-1">{item.content}</p>
              {item.attachmentUrl && (
                <a
                  href={item.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 mt-1 text-[11px] font-medium text-slate-700 underline underline-offset-2"
                >
                  View attachment <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs text-slate-500">No evidence has been submitted yet.</p>
      )}

      {!isClosed && (
        <form onSubmit={handleSubmit} className="border-t border-slate-100 pt-4 space-y-3">
          <label className="block text-[11px] font-semibold text-slate-700">
            Add evidence
            <select
              value={evidenceType}
              onChange={(event) => setEvidenceType(event.target.value as typeof evidenceType)}
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="note">Case note</option>
              <option value="payment_reference">Payment reference</option>
              <option value="delivery_proof">Delivery proof</option>
              <option value="receipt">Receipt</option>
              <option value="communication">Communication</option>
            </select>
          </label>
          <textarea
            required
            minLength={3}
            maxLength={3000}
            rows={3}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Describe the evidence and what it establishes."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800"
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <label className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-[11px] font-semibold text-slate-700 cursor-pointer hover:bg-slate-50">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5" />}
              {uploading ? 'Uploading…' : 'Upload receipt image'}
              <input
                type="file"
                accept="image/*"
                disabled={uploading || saving}
                onChange={(event) => {
                  void handleUpload(event.target.files?.[0]);
                  event.currentTarget.value = '';
                }}
                className="sr-only"
              />
            </label>
            <label className="flex-1 flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2">
              <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="url"
                value={attachmentUrl}
                onChange={(event) => setAttachmentUrl(event.target.value)}
                placeholder="Or paste an HTTPS attachment link"
                className="w-full text-[11px] outline-none"
              />
            </label>
          </div>
          {error && <p role="alert" className="flex items-center gap-1.5 text-[11px] text-rose-700"><AlertCircle className="w-3.5 h-3.5" />{error}</p>}
          {success && <p role="status" className="text-[11px] text-emerald-700">{success}</p>}
          <button
            type="submit"
            disabled={saving || uploading || !content.trim()}
            className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-[11px] font-semibold disabled:opacity-50"
          >
            {saving ? 'Submitting…' : 'Submit evidence'}
          </button>
        </form>
      )}
      {isClosed && <p className="text-[11px] text-slate-500">This case is closed; evidence submission is disabled.</p>}
    </section>
  );
};
