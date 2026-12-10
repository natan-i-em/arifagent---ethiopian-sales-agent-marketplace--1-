import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DisputeEvidenceSchema,
  ResolveDisputeSchema,
  UpdateDisputeStatusSchema,
} from '../src/middleware/zodValidators.js';

describe('dispute arbitration validation', () => {
  it('accepts only explicit supported administrative outcomes', () => {
    const decisions = [
      'release_agent_commission',
      'cancel_order',
      'refund_instruction_only',
      'dismissed',
    ];
    for (const resolutionDecision of decisions) {
      assert.equal(
        ResolveDisputeSchema.safeParse({
          resolutionDecision,
          resolutionNote: 'Reviewed the submitted case evidence and order records.',
        }).success,
        true,
      );
    }

    assert.equal(
      ResolveDisputeSchema.safeParse({
        resolutionDecision: 'Ruling in favor of Sales Agent',
        resolutionNote: 'Reviewed the submitted case evidence and order records.',
      }).success,
      false,
    );
  });

  it('requires a substantive ruling explanation', () => {
    assert.equal(
      ResolveDisputeSchema.safeParse({
        resolutionDecision: 'dismissed',
        resolutionNote: 'Not enough.',
      }).success,
      false,
    );
  });

  it('allows only active review workflow states', () => {
    assert.equal(UpdateDisputeStatusSchema.safeParse({ status: 'UNDER_REVIEW' }).success, true);
    assert.equal(UpdateDisputeStatusSchema.safeParse({ status: 'AWAITING_EVIDENCE' }).success, true);
    assert.equal(UpdateDisputeStatusSchema.safeParse({ status: 'RESOLVED' }).success, false);
  });

  it('accepts evidence links only when they use HTTPS', () => {
    const evidence = {
      evidenceType: 'receipt',
      content: 'Receipt image for the transfer reference on the order.',
    };
    assert.equal(DisputeEvidenceSchema.safeParse(evidence).success, true);
    assert.equal(
      DisputeEvidenceSchema.safeParse({ ...evidence, attachmentUrl: 'http://example.com/receipt.png' }).success,
      false,
    );
    assert.equal(
      DisputeEvidenceSchema.safeParse({ ...evidence, attachmentUrl: 'https://example.com/receipt.png' }).success,
      true,
    );
  });
});
