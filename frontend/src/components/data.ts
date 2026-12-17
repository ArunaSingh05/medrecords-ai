// Synthetic mock data for the UI preview. Nothing here talks to the backend.

export type View = 'overview' | 'ask' | 'labs' | 'meds' | 'docs'

export type Member = { id: string; name: string; relation: string; age: number; tint: string }

export type DocType = 'Lab report' | 'Prescription' | 'Discharge summary' | 'Scan'

export type Doc = {
  id: string
  memberId: string
  title: string
  source: string
  type: DocType
  date: string
  pages: number
  method: 'pdf' | 'ocr'
  status: 'ready' | 'processing'
}

export type Source = { docId: string; page: number; quote: string }

export type LabPoint = { date: string; value: number; docId: string; page: number }

export type LabSeries = {
  memberId: string
  test: string
  loinc: string
  unit: string
  range: [number, number]
  points: LabPoint[]
}

export type Medication = {
  memberId: string
  name: string
  strength: string
  form: string
  frequency: string
  timing?: string
  duration?: string
  prescribedOn: string
  prescriber: string
  active: boolean
  source: Source
}

export const members: Member[] = [
  { id: 'me', name: 'Asha Verma', relation: 'You', age: 52, tint: 'bg-teal-600' },
  { id: '2', name: 'Ravi Verma', relation: 'Spouse', age: 56, tint: 'bg-indigo-500' },
  { id: '3', name: 'Meera Verma', relation: 'Daughter', age: 19, tint: 'bg-rose-500' },
]

export const docs: Doc[] = [
  {
    id: 'd1',
    memberId: 'me',
    title: 'Comprehensive metabolic panel',
    source: 'Sunrise Diagnostics',
    type: 'Lab report',
    date: '2026-01-14',
    pages: 2,
    method: 'pdf',
    status: 'ready',
  },
  {
    id: 'd2',
    memberId: 'me',
    title: 'Prescription',
    source: 'Dr. N. Iyer, Endocrinology',
    type: 'Prescription',
    date: '2026-01-20',
    pages: 1,
    method: 'ocr',
    status: 'ready',
  },
  {
    id: 'd3',
    memberId: 'me',
    title: 'Quarterly blood work',
    source: 'Sunrise Diagnostics',
    type: 'Lab report',
    date: '2026-04-11',
    pages: 3,
    method: 'pdf',
    status: 'ready',
  },
  {
    id: 'd4',
    memberId: 'me',
    title: 'Quarterly blood work',
    source: 'Sunrise Diagnostics',
    type: 'Lab report',
    date: '2026-07-09',
    pages: 2,
    method: 'pdf',
    status: 'ready',
  },
  {
    id: 'd6',
    memberId: 'me',
    title: 'Discharge summary',
    source: 'City General Hospital',
    type: 'Discharge summary',
    date: '2026-08-22',
    pages: 4,
    method: 'pdf',
    status: 'ready',
  },
  {
    id: 'd5',
    memberId: 'me',
    title: 'Quarterly blood work',
    source: 'Sunrise Diagnostics',
    type: 'Lab report',
    date: '2026-10-02',
    pages: 2,
    method: 'pdf',
    status: 'ready',
  },
  {
    id: 'd10',
    memberId: 'me',
    title: 'Thyroid ultrasound',
    source: 'Clearview Imaging',
    type: 'Scan',
    date: '2026-12-15',
    pages: 2,
    method: 'ocr',
    status: 'processing',
  },
  {
    id: 'd7',
    memberId: '2',
    title: 'Lipid profile',
    source: 'Sunrise Diagnostics',
    type: 'Lab report',
    date: '2026-03-03',
    pages: 1,
    method: 'pdf',
    status: 'ready',
  },
  {
    id: 'd8',
    memberId: '2',
    title: 'Prescription',
    source: 'Dr. A. Khan, Cardiology',
    type: 'Prescription',
    date: '2026-03-05',
    pages: 1,
    method: 'ocr',
    status: 'ready',
  },
  {
    id: 'd9',
    memberId: '2',
    title: 'Lipid profile',
    source: 'Sunrise Diagnostics',
    type: 'Lab report',
    date: '2026-09-18',
    pages: 1,
    method: 'pdf',
    status: 'ready',
  },
]

const q = (d1: string, d3: string, d4: string, d5: string) =>
  [
    ['2026-01-14', d1],
    ['2026-04-11', d3],
    ['2026-07-09', d4],
    ['2026-10-02', d5],
  ] as const

const mySeries = (test: string, loinc: string, unit: string, range: [number, number], values: number[]): LabSeries => ({
  memberId: 'me',
  test,
  loinc,
  unit,
  range,
  points: q('d1', 'd3', 'd4', 'd5').map(([date, docId], i) => ({ date, docId, page: 1, value: values[i] })),
})

export const labs: LabSeries[] = [
  mySeries('HbA1c', '4548-4', '%', [4.0, 5.6], [7.8, 7.4, 7.1, 6.9]),
  mySeries('Fasting glucose', '1558-6', 'mg/dL', [70, 99], [142, 131, 124, 118]),
  mySeries('LDL cholesterol', '13457-7', 'mg/dL', [0, 100], [128, 119, 104, 96]),
  mySeries('TSH', '3016-3', 'mIU/L', [0.4, 4.0], [2.1, 2.4, 3.1, 2.8]),
  mySeries('Hemoglobin', '718-7', 'g/dL', [12, 15.5], [12.4, 12.9, 13.1, 13.4]),
  {
    memberId: '2',
    test: 'LDL cholesterol',
    loinc: '13457-7',
    unit: 'mg/dL',
    range: [0, 100],
    points: [
      { date: '2026-03-03', value: 162, docId: 'd7', page: 1 },
      { date: '2026-09-18', value: 141, docId: 'd9', page: 1 },
    ],
  },
  {
    memberId: '2',
    test: 'Creatinine',
    loinc: '2160-0',
    unit: 'mg/dL',
    range: [0.7, 1.3],
    points: [
      { date: '2026-03-03', value: 1.0, docId: 'd7', page: 1 },
      { date: '2026-09-18', value: 1.1, docId: 'd9', page: 1 },
    ],
  },
]

export const meds: Medication[] = [
  {
    memberId: 'me',
    name: 'Metformin',
    strength: '500 mg',
    form: 'Tablet',
    frequency: '1-0-1',
    timing: 'After food',
    duration: '6 months',
    prescribedOn: '2026-01-20',
    prescriber: 'Dr. N. Iyer',
    active: true,
    source: { docId: 'd2', page: 1, quote: 'Tab. Metformin 500 mg  1-0-1  after food x 6 months' },
  },
  {
    memberId: 'me',
    name: 'Levothyroxine',
    strength: '25 mcg',
    form: 'Tablet',
    frequency: '1-0-0',
    timing: 'Before food',
    duration: 'Ongoing',
    prescribedOn: '2026-01-20',
    prescriber: 'Dr. N. Iyer',
    active: true,
    source: { docId: 'd2', page: 1, quote: 'Tab. Levothyroxine 25 mcg  1-0-0  empty stomach' },
  },
  {
    memberId: 'me',
    name: 'Atorvastatin',
    strength: '10 mg',
    form: 'Tablet',
    frequency: '0-0-1',
    timing: 'After food',
    duration: '3 months',
    prescribedOn: '2026-08-22',
    prescriber: 'City General Hospital',
    active: true,
    source: { docId: 'd6', page: 3, quote: 'Tab. Atorvastatin 10 mg  0-0-1  x 3 months' },
  },
  {
    memberId: 'me',
    name: 'Pantoprazole',
    strength: '40 mg',
    form: 'Tablet',
    frequency: '1-0-0',
    timing: 'Before food',
    duration: '14 days',
    prescribedOn: '2026-08-22',
    prescriber: 'City General Hospital',
    active: false,
    source: { docId: 'd6', page: 3, quote: 'Tab. Pantoprazole 40 mg  1-0-0  before breakfast x 14 days' },
  },
  {
    memberId: 'me',
    name: 'Paracetamol',
    strength: '650 mg',
    form: 'Tablet',
    frequency: 'SOS',
    prescribedOn: '2026-08-22',
    prescriber: 'City General Hospital',
    active: false,
    source: { docId: 'd6', page: 3, quote: 'Tab. Paracetamol 650 mg  SOS for fever' },
  },
  {
    memberId: '2',
    name: 'Amlodipine',
    strength: '5 mg',
    form: 'Tablet',
    frequency: '1-0-0',
    timing: 'After food',
    duration: 'Ongoing',
    prescribedOn: '2026-03-05',
    prescriber: 'Dr. A. Khan',
    active: true,
    source: { docId: 'd8', page: 1, quote: 'Tab. Amlodipine 5 mg  1-0-0' },
  },
  {
    memberId: '2',
    name: 'Rosuvastatin',
    strength: '10 mg',
    form: 'Tablet',
    frequency: '0-0-1',
    timing: 'After food',
    duration: '6 months',
    prescribedOn: '2026-03-05',
    prescriber: 'Dr. A. Khan',
    active: true,
    source: { docId: 'd8', page: 1, quote: 'Tab. Rosuvastatin 10 mg  0-0-1  x 6 months' },
  },
]

export type TraceStep = { tool: string; detail: string; ms: number }

export type ChatMessage = {
  id: number
  role: 'user' | 'assistant'
  text: string
  citations?: Source[]
  trace?: TraceStep[]
  chart?: string // lab test name to render inline
  streaming?: boolean
}

export const starterChat: ChatMessage[] = [
  { id: 1, role: 'user', text: 'How has my HbA1c changed this year?' },
  {
    id: 2,
    role: 'assistant',
    text: 'Your HbA1c went from **7.8 %** in January [1] to **6.9 %** in October [2], a steady drop across all four reports. Every reading is still above the lab’s reference range of 4.0–5.6 % [2].',
    chart: 'HbA1c',
    citations: [
      { docId: 'd1', page: 1, quote: 'HbA1c (Glycated haemoglobin)   7.8   %   4.0 - 5.6' },
      { docId: 'd5', page: 1, quote: 'HbA1c (Glycated haemoglobin)   6.9   %   4.0 - 5.6' },
    ],
    trace: [
      { tool: 'Text-to-SQL', detail: "SELECT result_date, value FROM v_labs WHERE loinc = '4548-4'", ms: 412 },
      { tool: 'Trend chart', detail: 'HbA1c · 4 points · 2026', ms: 86 },
      { tool: 'Guardrails', detail: 'Checked: no diagnosis, no dose advice', ms: 14 },
    ],
  },
]

export const demoReply: Omit<ChatMessage, 'id' | 'role'> = {
  text: 'You have **3 active medicines**: Metformin 500 mg twice a day after food [1], Levothyroxine 25 mcg each morning before food [1], and Atorvastatin 10 mg at night [2]. For any change in dose, please check with your doctor.',
  citations: [
    { docId: 'd2', page: 1, quote: 'Tab. Metformin 500 mg  1-0-1  after food x 6 months' },
    { docId: 'd6', page: 3, quote: 'Tab. Atorvastatin 10 mg  0-0-1  x 3 months' },
  ],
  trace: [
    { tool: 'Hybrid search', detail: '"active medicines" · 12 chunks → reranked to 4', ms: 238 },
    { tool: 'Text-to-SQL', detail: 'SELECT name, strength, frequency FROM v_meds WHERE active', ms: 301 },
    { tool: 'Guardrails', detail: 'Checked: no diagnosis, no dose advice', ms: 11 },
  ],
}

export const suggestions = [
  'Which medicines am I taking right now?',
  'Compare my cholesterol in April and October',
  'What did the discharge summary say?',
  'When was my last thyroid test?',
]

export const docById = (id: string) => docs.find((d) => d.id === id)!

export const fmtDate = (
  iso: string,
  opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', opts)

export const status = (v: number, [lo, hi]: [number, number]) => (v > hi ? 'high' : v < lo ? 'low' : 'ok')

/** URL prefix for a member: the signed-in person is /me, others are /family/:id (no names in URLs). */
export const memberPath = (id: string) => (id === 'me' ? '/me' : `/family/${id}`)

/** URL-safe id for a lab test, e.g. "LDL cholesterol" -> "ldl-cholesterol". */
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
