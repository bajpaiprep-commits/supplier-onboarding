/**
 * Vendorsure — Seed Data & Configuration
 * Realistic Indian enterprise suppliers, compliance certificates, risk factors,
 * and commercial pricing metadata.
 */

(function (global) {
  'use strict';

  const DEFAULT_WEIGHTS = {
    financial: 25,
    compliance: 25,
    singleSource: 20,
    esg: 15,
    geopolitical: 15
  };

  const WEIGHT_PRESETS = {
    balanced: {
      label: 'Balanced',
      weights: { financial: 25, compliance: 25, singleSource: 20, esg: 15, geopolitical: 15 }
    },
    financial: {
      label: 'Financial Focus',
      weights: { financial: 40, compliance: 25, singleSource: 15, esg: 10, geopolitical: 10 }
    },
    resilience: {
      label: 'Supply Resilience',
      weights: { financial: 15, compliance: 15, singleSource: 35, esg: 10, geopolitical: 25 }
    },
    esg: {
      label: 'ESG & Compliance',
      weights: { financial: 15, compliance: 30, singleSource: 10, esg: 35, geopolitical: 10 }
    }
  };

  const COMMERCIAL = {
    productName: 'Supplier onboarding',
    pilot: {
      name: 'Enterprise Pilot',
      priceINR: 150000,
      durationDays: 60,
      vendorCap: 100,
      tagline: '60-day pilot · up to 100 vendors · KYC/GSTIN/MSME automation'
    },
    annual: {
      name: 'Annual Licence',
      priceINR: 600000,
      tagline: 'Unlimited onboarding workflows & immutable audit trails'
    },
    expansion: {
      name: 'Procurement & Supply-Chain Intelligence',
      indicativeAddonINR: 360000,
      tagline: 'Continuous risk monitoring, spend concentration, ESG & alternate-source alerts'
    },
    usdRate: 84
  };

  function calcRiskScore(factors, weights) {
    const w = weights || DEFAULT_WEIGHTS;
    const totalW = w.financial + w.compliance + w.singleSource + w.esg + w.geopolitical;
    if (!totalW) return 0;
    const weighted =
      (factors.financial * w.financial) +
      (factors.compliance * w.compliance) +
      (factors.singleSource * w.singleSource) +
      (factors.esg * w.esg) +
      (factors.geopolitical * w.geopolitical);
    return Math.round(weighted / totalW);
  }

  function makeChecks(pan, gstin, bank, msme, iso, sanctions, refs) {
    return [
      { id: 'pan', label: 'PAN Verification (NSDL)', status: pan, ref: refs.pan, updatedAt: refs.updatedAt },
      { id: 'gstin', label: 'GSTIN & Filing Status', status: gstin, ref: refs.gstin, updatedAt: refs.updatedAt },
      { id: 'bank', label: 'Cancelled Cheque / Bank Penny-Drop', status: bank, ref: refs.bank, updatedAt: refs.updatedAt },
      { id: 'msme', label: 'MSME Udyam Classification', status: msme, ref: refs.msme, updatedAt: refs.updatedAt },
      { id: 'iso', label: 'ISO 9001 Quality Certificate', status: iso, ref: refs.iso, updatedAt: refs.updatedAt },
      { id: 'sanctions', label: 'Sanctions & Watchlist Screening', status: sanctions, ref: refs.sanctions, updatedAt: refs.updatedAt }
    ];
  }

  const rawVendors = [
    {
      id: 'VND-1041',
      name: 'Sahyadri Precision Castings Pvt Ltd',
      category: 'Manufacturing',
      city: 'Pune',
      state: 'Maharashtra',
      pan: 'AABCS4821K',
      gstin: '27AABCS4821K1Z5',
      msmeStatus: 'Medium Enterprise',
      udyamId: 'UDYAM-MH-26-0048219',
      isoCert: 'ISO 9001:2015',
      bankVerified: true,
      annualSpendINR: 48000000,
      stage: 'Approved',
      cycleDays: 4.2,
      contactName: 'Rajesh Kulkarni',
      contactEmail: 'compliance@sahyadricastings.in',
      invitedAt: '2026-11-04T09:15:00Z',
      updatedAt: '2026-12-18T14:22:00Z',
      riskFactors: { financial: 14, compliance: 12, singleSource: 32, esg: 16, geopolitical: 15 },
      checks: makeChecks('verified', 'verified', 'verified', 'verified', 'verified', 'verified', {
        pan: 'AABCS4821K · Name Match 100%',
        gstin: '27AABCS4821K1Z5 · Active (GSTR-3B Filed)',
        bank: 'HDFC ****4910 · Penny-Drop ₹1 Matched',
        msme: 'UDYAM-MH-26-0048219 · Medium',
        iso: 'ISO 9001:2015 · Valid thru Oct 2027',
        sanctions: 'Cleared · OFAC / UN / FIU-IND',
        updatedAt: '2026-12-18T14:20:00Z'
      }),
      auditLog: [
        { ts: '2026-12-18T14:22:00Z', actor: 'Meera Nair', action: 'Vendor Approved', detail: 'All 6 mandatory KYC checks verified; SLA achieved in 4.2 days.' },
        { ts: '2026-12-12T11:05:00Z', actor: 'Auto-Verify', action: 'Bank Penny-Drop Passed', detail: 'HDFC account beneficiary matched corporate entity name.' },
        { ts: '2026-11-04T09:15:00Z', actor: 'Vikram Deshmukh', action: 'Supplier Invited', detail: 'Onboarding invite dispatched to compliance@sahyadricastings.in.' }
      ]
    },
    {
      id: 'VND-1042',
      name: 'Kaveri Cold Chain Logistics Ltd',
      category: 'Logistics',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pan: 'AADCK9104M',
      gstin: '33AADCK9104M1Z2',
      msmeStatus: 'Non-MSME',
      udyamId: 'N/A (Large Enterprise)',
      isoCert: 'ISO 9001:2015',
      bankVerified: true,
      annualSpendINR: 31000000,
      stage: 'Compliance Review',
      cycleDays: 8.6,
      contactName: 'Senthil Murugan',
      contactEmail: 'finance@kavericoldchain.co.in',
      invitedAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-26T16:10:00Z',
      riskFactors: { financial: 48, compliance: 62, singleSource: 58, esg: 50, geopolitical: 48 },
      checks: makeChecks('verified', 'verified', 'verified', 'verified', 'pending', 'flagged', {
        pan: 'AADCK9104M · Active Corporate PAN',
        gstin: '33AADCK9104M1Z2 · 1 Late Filing (Q2 FY26)',
        bank: 'ICICI ****8821 · Penny-Drop Verified',
        msme: 'Self-declared Non-MSME · Verified',
        iso: 'ISO 9001 renewal certificate awaited',
        sanctions: 'Adverse media alert: port strike litigation',
        updatedAt: '2026-12-26T16:10:00Z'
      }),
      auditLog: [
        { ts: '2026-12-26T16:10:00Z', actor: 'Meera Nair', action: 'Escalated to Review', detail: 'Pending updated ISO 9001 certificate and legal clearance on adverse media hit.' },
        { ts: '2026-12-19T12:30:00Z', actor: 'Auto-Verify', action: 'GST Filing Note', detail: 'GSTR-3B for Sep 2026 filed 9 days past due date.' },
        { ts: '2026-12-01T10:00:00Z', actor: 'Ananya Rao', action: 'Supplier Invited', detail: 'Cold-chain corridor onboarding initiated for South India.' }
      ]
    },
    {
      id: 'VND-1043',
      name: 'Deccan Polymers & Resins Pvt Ltd',
      category: 'Chemicals',
      city: 'Hyderabad',
      state: 'Telangana',
      pan: 'AAECD3319P',
      gstin: '36AAECD3319P1Z8',
      msmeStatus: 'Non-MSME',
      udyamId: 'N/A',
      isoCert: 'Expired (ISO 9001)',
      bankVerified: false,
      annualSpendINR: 26500000,
      stage: 'Blocked',
      cycleDays: 14.1,
      contactName: 'Kiran Reddy',
      contactEmail: 'accounts@deccanpolymers.in',
      invitedAt: '2026-11-12T08:40:00Z',
      updatedAt: '2026-12-24T11:45:00Z',
      riskFactors: { financial: 76, compliance: 92, singleSource: 84, esg: 88, geopolitical: 64 },
      checks: makeChecks('verified', 'flagged', 'flagged', 'verified', 'flagged', 'flagged', {
        pan: 'AAECD3319P · Active',
        gstin: '36AAECD3319P1Z8 · Suspended / Return Default',
        bank: 'Axis ****1193 · Name mismatch on penny-drop',
        msme: 'Non-MSME declaration recorded',
        iso: 'ISO 9001:2015 expired 14 Nov 2026',
        sanctions: 'Flagged · State PCB environmental penalty notice',
        updatedAt: '2026-12-24T11:45:00Z'
      }),
      auditLog: [
        { ts: '2026-12-24T11:45:00Z', actor: 'Meera Nair', action: 'Vendor Blocked', detail: 'Blocked pending resolution of GSTIN suspension, bank mismatch, and PCB notice.' },
        { ts: '2026-12-20T09:18:00Z', actor: 'Auto-Verify', action: 'Bank Penny-Drop Failed', detail: 'Beneficiary returned affiliate trading name instead of legal entity.' },
        { ts: '2026-11-12T08:40:00Z', actor: 'Vikram Deshmukh', action: 'Supplier Invited', detail: 'Added under Polymers & Resins sourcing event.' }
      ]
    },
    {
      id: 'VND-1044',
      name: 'Narmada Corrugated Packaging LLP',
      category: 'Packaging',
      city: 'Vadodara',
      state: 'Gujarat',
      pan: 'ABCFN7742B',
      gstin: '24ABCFN7742B1Z9',
      msmeStatus: 'Small Enterprise',
      udyamId: 'UDYAM-GJ-24-0091843',
      isoCert: 'ISO 9001:2015',
      bankVerified: true,
      annualSpendINR: 19500000,
      stage: 'Approved',
      cycleDays: 3.8,
      contactName: 'Hemant Patel',
      contactEmail: 'ops@narmadapackaging.in',
      invitedAt: '2026-10-28T11:20:00Z',
      updatedAt: '2026-12-10T15:00:00Z',
      riskFactors: { financial: 22, compliance: 18, singleSource: 34, esg: 22, geopolitical: 26 },
      checks: makeChecks('verified', 'verified', 'verified', 'verified', 'verified', 'verified', {
        pan: 'ABCFN7742B · LLP Match Confirmed',
        gstin: '24ABCFN7742B1Z9 · Active · Compliant',
        bank: 'SBI ****6204 · Penny-Drop Verified',
        msme: 'UDYAM-GJ-24-0091843 · Small (45-day rule active)',
        iso: 'ISO 9001:2015 · Valid thru Aug 2027',
        sanctions: 'Cleared · Zero adverse hits',
        updatedAt: '2026-12-10T15:00:00Z'
      }),
      auditLog: [
        { ts: '2026-12-10T15:00:00Z', actor: 'Ananya Rao', action: 'Vendor Approved', detail: 'MSME Section 43B(h) payment term tag applied (45-day cap).' },
        { ts: '2026-11-01T14:00:00Z', actor: 'Auto-Verify', action: 'Udyam Verified', detail: 'Small Enterprise certificate confirmed on Ministry portal.' }
      ]
    },
    {
      id: 'VND-1045',
      name: 'IndusGrid Cloud Systems Pvt Ltd',
      category: 'IT Services',
      city: 'Bengaluru',
      state: 'Karnataka',
      pan: 'AABCI6630R',
      gstin: '29AABCI6630R1Z1',
      msmeStatus: 'Non-MSME',
      udyamId: 'N/A',
      isoCert: 'ISO 27001 / 9001',
      bankVerified: true,
      annualSpendINR: 34000000,
      stage: 'Approved',
      cycleDays: 5.1,
      contactName: 'Priya Sundaram',
      contactEmail: 'legal@indusgrid.io',
      invitedAt: '2026-11-08T07:30:00Z',
      updatedAt: '2026-12-15T10:12:00Z',
      riskFactors: { financial: 18, compliance: 14, singleSource: 42, esg: 12, geopolitical: 20 },
      checks: makeChecks('verified', 'verified', 'verified', 'verified', 'verified', 'verified', {
        pan: 'AABCI6630R · Verified',
        gstin: '29AABCI6630R1Z1 · Active · Regular',
        bank: 'Kotak ****3348 · Penny-Drop Verified',
        msme: 'Non-MSME · Verified',
        iso: 'ISO 9001 + SOC2 Type II attached',
        sanctions: 'Cleared · Global watchlist clean',
        updatedAt: '2026-12-15T10:12:00Z'
      }),
      auditLog: [
        { ts: '2026-12-15T10:12:00Z', actor: 'Meera Nair', action: 'Vendor Approved', detail: 'InfoSec & SOC2 Type II addendum approved for ERP integration.' },
        { ts: '2026-11-11T09:45:00Z', actor: 'Auto-Verify', action: 'GSTIN Active', detail: 'Continuous 12-month GSTR-1/3B filing streak confirmed.' }
      ]
    },
    {
      id: 'VND-1046',
      name: 'Vindhya Specialty Chemicals Ltd',
      category: 'Chemicals',
      city: 'Ankleshwar',
      state: 'Gujarat',
      pan: 'AAACV2905L',
      gstin: '24AAACV2905L1Z4',
      msmeStatus: 'Non-MSME',
      udyamId: 'N/A',
      isoCert: 'ISO 9001:2015',
      bankVerified: true,
      annualSpendINR: 29000000,
      stage: 'Compliance Review',
      cycleDays: 9.4,
      contactName: 'Deepak Joshi',
      contactEmail: 'ehs@vindhyaspec.in',
      invitedAt: '2026-12-03T11:00:00Z',
      updatedAt: '2026-12-25T17:30:00Z',
      riskFactors: { financial: 52, compliance: 64, singleSource: 70, esg: 74, geopolitical: 44 },
      checks: makeChecks('verified', 'verified', 'verified', 'verified', 'verified', 'pending', {
        pan: 'AAACV2905L · Verified',
        gstin: '24AAACV2905L1Z4 · Active',
        bank: 'BOB ****7712 · Penny-Drop Verified',
        msme: 'Non-MSME declaration confirmed',
        iso: 'ISO 9001:2015 · Valid thru Mar 2027',
        sanctions: 'Pending manual EHS consent verification (GPCB)',
        updatedAt: '2026-12-25T17:30:00Z'
      }),
      auditLog: [
        { ts: '2026-12-25T17:30:00Z', actor: 'Vikram Deshmukh', action: 'Compliance Review Opened', detail: 'GPCB Hazardous Waste authorization renewal under review.' },
        { ts: '2026-12-09T14:22:00Z', actor: 'Auto-Verify', action: 'Bank Verified', detail: 'Bank of Baroda cancelled cheque & penny-drop passed.' }
      ]
    },
    {
      id: 'VND-1047',
      name: 'Malabar Freight Forwarders Pvt Ltd',
      category: 'Logistics',
      city: 'Kochi',
      state: 'Kerala',
      pan: 'AABCM5198D',
      gstin: '32AABCM5198D1Z6',
      msmeStatus: 'Micro Enterprise',
      udyamId: 'UDYAM-KL-07-0012839',
      isoCert: 'Pending Upload',
      bankVerified: true,
      annualSpendINR: 14500000,
      stage: 'KYC Submitted',
      cycleDays: 4.5,
      contactName: 'Thomas Mathew',
      contactEmail: 'docs@malabarfreight.in',
      invitedAt: '2026-12-19T06:50:00Z',
      updatedAt: '2026-12-26T10:15:00Z',
      riskFactors: { financial: 36, compliance: 40, singleSource: 30, esg: 34, geopolitical: 52 },
      checks: makeChecks('verified', 'verified', 'verified', 'pending', 'pending', 'verified', {
        pan: 'AABCM5198D · Verified',
        gstin: '32AABCM5198D1Z6 · Active',
        bank: 'Federal Bank ****9021 · Penny-Drop Verified',
        msme: 'Udyam certificate submitted · awaiting validation',
        iso: 'ISO 9001 doc requested from vendor',
        sanctions: 'Cleared · No hits',
        updatedAt: '2026-12-26T10:15:00Z'
      }),
      auditLog: [
        { ts: '2026-12-26T10:15:00Z', actor: 'Vendor Portal', action: 'KYC Package Submitted', detail: 'PAN, GSTIN, and cheque uploaded by Thomas Mathew.' },
        { ts: '2026-12-19T06:50:00Z', actor: 'Ananya Rao', action: 'Supplier Invited', detail: 'Coastal shipping contingency partner invited.' }
      ]
    },
    {
      id: 'VND-1048',
      name: 'Aravalli Tooling & Die Works',
      category: 'Manufacturing',
      city: 'Gurugram',
      state: 'Haryana',
      pan: 'AADFA8412C',
      gstin: '06AADFA8412C1Z3',
      msmeStatus: 'Small Enterprise',
      udyamId: 'UDYAM-HR-05-0039104',
      isoCert: 'ISO 9001:2015',
      bankVerified: false,
      annualSpendINR: 22500000,
      stage: 'KYC Submitted',
      cycleDays: 3.9,
      contactName: 'Nitin Sharma',
      contactEmail: 'billing@aravallitooling.com',
      invitedAt: '2026-12-20T09:10:00Z',
      updatedAt: '2026-12-26T13:40:00Z',
      riskFactors: { financial: 44, compliance: 38, singleSource: 46, esg: 42, geopolitical: 38 },
      checks: makeChecks('verified', 'verified', 'pending', 'verified', 'verified', 'pending', {
        pan: 'AADFA8412C · Verified',
        gstin: '06AADFA8412C1Z3 · Active',
        bank: 'Cancelled cheque uploaded · penny-drop queued',
        msme: 'UDYAM-HR-05-0039104 · Small',
        iso: 'ISO 9001:2015 · Valid thru Jan 2027 (expiring)',
        sanctions: 'Screening batch queued',
        updatedAt: '2026-12-26T13:40:00Z'
      }),
      auditLog: [
        { ts: '2026-12-26T13:40:00Z', actor: 'Vendor Portal', action: 'KYC Package Submitted', detail: 'Bank mandate submitted for penny-drop verification.' },
        { ts: '2026-12-20T09:10:00Z', actor: 'Vikram Deshmukh', action: 'Supplier Invited', detail: 'Secondary tooling supplier onboarding triggered.' }
      ]
    },
    {
      id: 'VND-1049',
      name: 'Godavari Bio-Packs Pvt Ltd',
      category: 'Packaging',
      city: 'Visakhapatnam',
      state: 'Andhra Pradesh',
      pan: 'AABCG1028Q',
      gstin: '37AABCG1028Q1Z0',
      msmeStatus: 'Small Enterprise',
      udyamId: 'Pending',
      isoCert: 'Pending Upload',
      bankVerified: false,
      annualSpendINR: 9500000,
      stage: 'Invited',
      cycleDays: 1.5,
      contactName: 'Lakshmi Narayana',
      contactEmail: 'sales@godavaribiopacks.in',
      invitedAt: '2026-12-25T10:00:00Z',
      updatedAt: '2026-12-25T10:00:00Z',
      riskFactors: { financial: 35, compliance: 34, singleSource: 28, esg: 24, geopolitical: 46 },
      checks: makeChecks('pending', 'pending', 'pending', 'pending', 'pending', 'pending', {
        pan: 'Awaiting vendor submission',
        gstin: 'Awaiting vendor submission',
        bank: 'Awaiting cancelled cheque upload',
        msme: 'Awaiting Udyam certificate',
        iso: 'Awaiting quality certificate',
        sanctions: 'Runs automatically on submission',
        updatedAt: '2026-12-25T10:00:00Z'
      }),
      auditLog: [
        { ts: '2026-12-25T10:00:00Z', actor: 'Ananya Rao', action: 'Supplier Invited', detail: 'Onboarding invite emailed with secure upload link (7-day expiry).' }
      ]
    },
    {
      id: 'VND-1050',
      name: 'Sutlej Industrial Automation',
      category: 'Manufacturing',
      city: 'Ludhiana',
      state: 'Punjab',
      pan: 'AABCS7355H',
      gstin: '03AABCS7355H1Z7',
      msmeStatus: 'Medium Enterprise',
      udyamId: 'UDYAM-PB-12-0076521',
      isoCert: 'ISO 9001:2015',
      bankVerified: true,
      annualSpendINR: 37500000,
      stage: 'Approved',
      cycleDays: 4.9,
      contactName: 'Harpreet Singh',
      contactEmail: 'accounts@sutlejauto.in',
      invitedAt: '2026-11-15T08:00:00Z',
      updatedAt: '2026-12-12T16:50:00Z',
      riskFactors: { financial: 24, compliance: 22, singleSource: 38, esg: 30, geopolitical: 36 },
      checks: makeChecks('verified', 'verified', 'verified', 'verified', 'verified', 'verified', {
        pan: 'AABCS7355H · Verified',
        gstin: '03AABCS7355H1Z7 · Active · Compliant',
        bank: 'HDFC ****2087 · Penny-Drop Verified',
        msme: 'UDYAM-PB-12-0076521 · Medium',
        iso: 'ISO 9001:2015 · Valid thru Nov 2027',
        sanctions: 'Cleared · No hits',
        updatedAt: '2026-12-12T16:50:00Z'
      }),
      auditLog: [
        { ts: '2026-12-12T16:50:00Z', actor: 'Meera Nair', action: 'Vendor Approved', detail: 'PLC & assembly line automation supplier approved.' },
        { ts: '2026-11-22T12:15:00Z', actor: 'Auto-Verify', action: 'MSME Verified', detail: 'Medium Enterprise Udyam status confirmed.' }
      ]
    },
    {
      id: 'VND-1051',
      name: 'Chola CyberSec Advisory LLP',
      category: 'IT Services',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pan: 'AADFC4482E',
      gstin: '33AADFC4482E1Z2',
      msmeStatus: 'Micro Enterprise',
      udyamId: 'Pending',
      isoCert: 'ISO 27001 (In Progress)',
      bankVerified: false,
      annualSpendINR: 11500000,
      stage: 'Invited',
      cycleDays: 2.0,
      contactName: 'Karthik Subramanian',
      contactEmail: 'finance@cholacybersec.in',
      invitedAt: '2026-12-24T13:15:00Z',
      updatedAt: '2026-12-24T13:15:00Z',
      riskFactors: { financial: 30, compliance: 32, singleSource: 26, esg: 18, geopolitical: 48 },
      checks: makeChecks('pending', 'pending', 'pending', 'pending', 'pending', 'pending', {
        pan: 'Awaiting submission',
        gstin: 'Awaiting submission',
        bank: 'Awaiting cancelled cheque',
        msme: 'Awaiting Udyam registration',
        iso: 'Awaiting ISO 27001 attestation',
        sanctions: 'Pending KYC completion',
        updatedAt: '2026-12-24T13:15:00Z'
      }),
      auditLog: [
        { ts: '2026-12-24T13:15:00Z', actor: 'Ananya Rao', action: 'Supplier Invited', detail: 'VAPT and cloud security audit partner invited.' }
      ]
    },
    {
      id: 'VND-1052',
      name: 'Brahmaputra Carton & Foil Co.',
      category: 'Packaging',
      city: 'Guwahati',
      state: 'Assam',
      pan: 'AABCB6019N',
      gstin: '18AABCB6019N1Z5',
      msmeStatus: 'Small Enterprise',
      udyamId: 'UDYAM-AS-03-0021901',
      isoCert: 'Missing',
      bankVerified: false,
      annualSpendINR: 8800000,
      stage: 'Blocked',
      cycleDays: 11.8,
      contactName: 'Bikash Das',
      contactEmail: 'admin@brahmaputrapack.in',
      invitedAt: '2026-11-28T07:00:00Z',
      updatedAt: '2026-12-22T09:50:00Z',
      riskFactors: { financial: 82, compliance: 84, singleSource: 62, esg: 76, geopolitical: 88 },
      checks: makeChecks('verified', 'flagged', 'pending', 'verified', 'flagged', 'flagged', {
        pan: 'AABCB6019N · Active',
        gstin: '18AABCB6019N1Z5 · 3 consecutive GSTR-3B misses',
        bank: 'SBI ****0144 · Cheque blurred / rejected',
        msme: 'UDYAM-AS-03-0021901 · Small',
        iso: 'No active ISO or BIS certificate',
        sanctions: 'Director linked to struck-off entity (MCA)',
        updatedAt: '2026-12-22T09:50:00Z'
      }),
      auditLog: [
        { ts: '2026-12-22T09:50:00Z', actor: 'Meera Nair', action: 'Vendor Blocked', detail: 'MCA struck-off director association and repeat GST filing defaults.' },
        { ts: '2026-12-08T15:30:00Z', actor: 'Auto-Verify', action: 'Compliance Alert', detail: 'GSTR-3B returns missing for Aug–Oct 2026.' }
      ]
    }
  ];

  // Ensure initial riskScore accurately matches default weighted calculation
  const seedVendors = rawVendors.map(v => ({
    ...v,
    riskScore: calcRiskScore(v.riskFactors, DEFAULT_WEIGHTS)
  }));

  const seedDocuments = [
    {
      id: 'DOC-9001',
      vendorId: 'VND-1041',
      docType: 'ISO 9001:2015',
      title: 'Quality Management Certificate',
      number: 'TUV-IN-9001-44218',
      status: 'Verified',
      expiryDate: '2027-10-14',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9002',
      vendorId: 'VND-1041',
      docType: 'Liability Insurance',
      title: 'Commercial General Liability Policy',
      number: 'ICICI-CGL-882910',
      status: 'Expiring Soon',
      expiryDate: '2027-01-19',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9003',
      vendorId: 'VND-1042',
      docType: 'ISO 9001:2015',
      title: 'Cold Chain QMS Certificate',
      number: 'BSI-IN-CC-11904',
      status: 'Expiring Soon',
      expiryDate: '2027-01-08',
      lastNudgedAt: '2026-12-21T09:15:00Z',
      nudgeCount: 1
    },
    {
      id: 'DOC-9004',
      vendorId: 'VND-1042',
      docType: 'FSSAI',
      title: 'FSSAI Storage & Transit Licence',
      number: 'FSSAI-12422003009184',
      status: 'Verified',
      expiryDate: '2027-06-30',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9005',
      vendorId: 'VND-1043',
      docType: 'ISO 9001:2015',
      title: 'Chemical Processing QMS',
      number: 'DNV-HYD-7712',
      status: 'Missing',
      expiryDate: '2026-11-14',
      lastNudgedAt: '2026-12-22T14:00:00Z',
      nudgeCount: 2
    },
    {
      id: 'DOC-9006',
      vendorId: 'VND-1043',
      docType: 'GST Filing',
      title: 'GSTR-3B Compliance Summary',
      number: '36AAECD3319P1Z8-Q3',
      status: 'Missing',
      expiryDate: '2026-12-20',
      lastNudgedAt: '2026-12-23T11:30:00Z',
      nudgeCount: 1
    },
    {
      id: 'DOC-9007',
      vendorId: 'VND-1044',
      docType: 'BIS Certification',
      title: 'IS 2771 Corrugated Fibreboard Boxes',
      number: 'BIS-CM/L-7204192',
      status: 'Verified',
      expiryDate: '2027-08-22',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9008',
      vendorId: 'VND-1045',
      docType: 'Liability Insurance',
      title: 'Cyber & E&O Indemnity Policy',
      number: 'HDFC-CYB-501129',
      status: 'Verified',
      expiryDate: '2027-09-05',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9009',
      vendorId: 'VND-1046',
      docType: 'BIS Certification',
      title: 'IS Hazardous Chemical Packaging Consent',
      number: 'GPCB-ANK-88240',
      status: 'Expiring Soon',
      expiryDate: '2027-01-12',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9010',
      vendorId: 'VND-1046',
      docType: 'GST Filing',
      title: 'GSTR-1 & 3B FY26-27 Filing Proof',
      number: '24AAACV2905L1Z4-FY27',
      status: 'Verified',
      expiryDate: '2027-03-31',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9011',
      vendorId: 'VND-1047',
      docType: 'ISO 9001:2015',
      title: 'Freight Quality Assurance Certificate',
      number: 'PENDING',
      status: 'Missing',
      expiryDate: '2027-01-31',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9012',
      vendorId: 'VND-1048',
      docType: 'ISO 9001:2015',
      title: 'Precision Die Works QMS Certificate',
      number: 'SGS-HR-55190',
      status: 'Expiring Soon',
      expiryDate: '2027-01-25',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9013',
      vendorId: 'VND-1050',
      docType: 'Liability Insurance',
      title: 'Product Liability & Fire Coverage',
      number: 'NIAC-PB-409281',
      status: 'Verified',
      expiryDate: '2027-11-30',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9014',
      vendorId: 'VND-1050',
      docType: 'GST Filing',
      title: 'GSTR-3B Annual Reconciliation',
      number: '03AABCS7355H1Z7-FY27',
      status: 'Expiring Soon',
      expiryDate: '2027-02-05',
      lastNudgedAt: null,
      nudgeCount: 0
    },
    {
      id: 'DOC-9015',
      vendorId: 'VND-1052',
      docType: 'BIS Certification',
      title: 'Food-Grade Foil Compliance (BIS)',
      number: 'MISSING',
      status: 'Missing',
      expiryDate: '2026-10-30',
      lastNudgedAt: '2026-12-20T10:00:00Z',
      nudgeCount: 3
    },
    {
      id: 'DOC-9016',
      vendorId: 'VND-1044',
      docType: 'GST Filing',
      title: 'GSTR-3B Filing Attestation',
      number: '24ABCFN7742B1Z9-Q3',
      status: 'Verified',
      expiryDate: '2027-04-20',
      lastNudgedAt: null,
      nudgeCount: 0
    }
  ];

  const seedAlternates = [
    {
      id: 'ALT-201',
      name: 'Western PetroChem Formulations Ltd',
      category: 'Chemicals',
      replaces: 'Deccan Polymers & Resins Pvt Ltd',
      city: 'Dahej',
      state: 'Gujarat',
      pan: 'AABCW8291F',
      gstin: '24AABCW8291F1Z6',
      msmeStatus: 'Non-MSME',
      estRiskScore: 22,
      leadTimeDays: 6,
      costDelta: '+1.8%',
      benefit: 'ISO 14001 & GPCB Zero-Liquid-Discharge certified; eliminates Telangana single-source exposure'
    },
    {
      id: 'ALT-202',
      name: 'Konkan Cold Transport LLP',
      category: 'Logistics',
      replaces: 'Kaveri Cold Chain Logistics Ltd',
      city: 'Navi Mumbai',
      state: 'Maharashtra',
      pan: 'ABCFK3049J',
      gstin: '27ABCFK3049J1Z3',
      msmeStatus: 'Medium Enterprise',
      estRiskScore: 26,
      leadTimeDays: 4,
      costDelta: '-2.4%',
      benefit: 'Dual-port corridor coverage (JNPT + Cochin) with live GPS temperature telemetry'
    },
    {
      id: 'ALT-203',
      name: 'Tungabhadra MetalWorks Pvt Ltd',
      category: 'Manufacturing',
      replaces: 'Concentration buffer (Pune corridor)',
      city: 'Belagavi',
      state: 'Karnataka',
      pan: 'AABCT5102L',
      gstin: '29AABCT5102L1Z8',
      msmeStatus: 'Small Enterprise',
      estRiskScore: 25,
      leadTimeDays: 9,
      costDelta: '+0.6%',
      benefit: 'Balances Maharashtra casting concentration with Karnataka precision foundry capacity'
    },
    {
      id: 'ALT-204',
      name: 'Hooghly Kraft & Laminates Pvt Ltd',
      category: 'Packaging',
      replaces: 'Brahmaputra Carton & Foil Co.',
      city: 'Kolkata',
      state: 'West Bengal',
      pan: 'AABCH9940M',
      gstin: '19AABCH9940M1Z1',
      msmeStatus: 'Medium Enterprise',
      estRiskScore: 28,
      leadTimeDays: 5,
      costDelta: '-1.1%',
      benefit: 'Active BIS food-grade certification & zero GST defaults across 24 months'
    }
  ];

  const seedPilotRequests = [];

  global.VENDORSURE_SEED = {
    DEFAULT_WEIGHTS,
    WEIGHT_PRESETS,
    COMMERCIAL,
    calcRiskScore,
    vendors: seedVendors,
    documents: seedDocuments,
    alternates: seedAlternates,
    pilotRequests: seedPilotRequests
  };
})(typeof window !== 'undefined' ? window : globalThis);
