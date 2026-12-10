import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildUnifiedUsers, DirectoryAccount } from '../components/admin/userDirectory.js';

describe('admin user directory aggregation', () => {
  it('merges account and profile rows by normalized email and Ethiopian phone', () => {
    const accounts: DirectoryAccount[] = [
      {
        id: 'account-agent',
        email: 'Agent@Example.com ',
        fullName: 'Agent One',
        phone: '+251 911 234 567',
        role: 'salesperson',
        subcity: 'Bole',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ];
    const users = buildUnifiedUsers({
      accounts,
      businesses: [],
      salesPartners: [
        {
          id: 'profile-agent',
          fullName: 'Agent One',
          phone: '0911234567',
          email: 'agent@example.com',
          subcity: 'Bole',
          referralCode: 'AGENT-1',
          payoutDestination: undefined,
          totalAttributedSales: 0,
          verificationStatus: 'verified',
          joinedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });

    assert.equal(users.length, 1);
    assert.equal(users[0].id, 'account-agent');
    assert.equal(users[0].status, 'Verified sales agent');
    assert.match(users[0].metadata || '', /AGENT-1/);
  });

  it('merges supplier account and business by normalized phone when profile email differs', () => {
    const users = buildUnifiedUsers({
      accounts: [{
        id: 'account-supplier',
        email: 'owner@example.com',
        fullName: 'Store Owner',
        phone: '0911222333',
        role: 'supplier',
        subcity: 'Kirkos',
        createdAt: '2026-02-01T00:00:00.000Z',
      }],
      businesses: [{
        id: 'business-profile',
        name: 'Example Store',
        contactEmail: 'sales@example.com',
        phone: '+251 911 222 333',
        subcity: 'Kirkos',
        tinNumber: 'TIN-1',
        tradeName: 'Example Trade',
        commissionReserveBalance: 0,
        verificationStatus: 'pending',
        createdAt: '2026-02-02T00:00:00.000Z',
      }],
      salesPartners: [],
    });

    assert.equal(users.length, 1);
    assert.equal(users[0].name, 'Example Store');
    assert.equal(users[0].email, 'sales@example.com');
    assert.equal(users[0].status, 'Pending KYC');
  });

  it('collapses duplicate auth rows with case and phone-format differences', () => {
    const users = buildUnifiedUsers({
      accounts: [
        {
          id: 'account-first',
          email: 'person@example.com',
          fullName: 'First Record',
          phone: '+251 911 000 111',
          role: 'salesperson',
          subcity: 'Bole',
          createdAt: '2026-03-01T00:00:00.000Z',
        },
        {
          id: 'account-duplicate',
          email: 'PERSON@example.com',
          fullName: 'Duplicate Record',
          phone: '0911000111',
          role: 'salesperson',
          subcity: 'Bole',
          createdAt: '2026-03-02T00:00:00.000Z',
        },
      ],
      businesses: [],
      salesPartners: [],
    });

    assert.equal(users.length, 1);
    assert.equal(users[0].id, 'account-first');
  });

  it('does not create placeholder users or deduplicate unrelated roles', () => {
    const users = buildUnifiedUsers({
      accounts: [{
        id: 'account-admin',
        email: 'admin@example.com',
        fullName: 'Actual Admin',
        phone: '0911000000',
        role: 'admin',
        subcity: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      }],
      businesses: [],
      salesPartners: [],
    });

    assert.equal(users.length, 1);
    assert.equal(users[0].name, 'Actual Admin');
    assert.equal(users.some((user) => user.id === 'admin_primary'), false);
  });
});
