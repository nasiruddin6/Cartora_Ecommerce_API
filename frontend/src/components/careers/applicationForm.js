// Fields and checks for the job application form.
import { email, phone, required } from '../../utils/validation'

export const CV_TYPES = {
  'application/pdf': 'PDF',
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
}
export const CV_MAX_MB = 5
export const MOTIVATION_MAX = 1000
export const MAX_ENTRIES = 10
export const LANGUAGE_LEVELS = ['Basic', 'Conversational', 'Fluent', 'Native']

const optional = (check) => (value) => (value.trim() ? check(value) : '')
const thisMonth = () => new Date().toISOString().slice(0, 7)
const pastMonth = (label) => (value) => {
  if (!value) return `${label} is required.`
  return value <= thisMonth() ? '' : 'Choose this month or earlier.'
}

/**
 * Repeating sections. Each field may have `check(value, entry)`.
 * `type` is text (default), tel, email, month, textarea, checkbox or select.
 */
export const SECTIONS = [
  {
    id: 'experience',
    title: 'Work Experience',
    item: 'Work Experience',
    empty: 'No work experience added. That is fine for first jobs and internships.',
    fields: [
      { name: 'jobTitle', label: 'Job Title', check: required('Job title') },
      { name: 'company', label: 'Company', check: required('Company') },
      { name: 'companyPhone', label: 'Company’s Phone', type: 'tel', check: optional(phone) },
      { name: 'location', label: 'Location' },
      { name: 'current', label: 'I currently work here', type: 'checkbox' },
      { name: 'from', label: 'From', type: 'month', half: true, check: pastMonth('Start month') },
      {
        name: 'to',
        label: 'To',
        type: 'month',
        half: true,
        hiddenWhen: (entry) => entry.current,
        check: (value, entry) => {
          if (entry.current) return ''
          const error = pastMonth('End month')(value)
          return error || (entry.from && value < entry.from ? 'End month must be after the start.' : '')
        },
      },
      { name: 'description', label: 'Role description', type: 'textarea' },
    ],
  },
  {
    id: 'education',
    title: 'Education',
    item: 'Education',
    min: 1,
    fields: [
      { name: 'school', label: 'School or University Name', check: required('School or university') },
      { name: 'degree', label: 'Degree', check: required('Degree') },
      { name: 'field', label: 'Field of study' },
      { name: 'result', label: 'Overall Result (GPA)' },
      { name: 'from', label: 'From', type: 'month', half: true, check: pastMonth('Start month') },
      {
        name: 'to',
        label: 'To (or expected)',
        type: 'month',
        half: true,
        check: (value, entry) => {
          if (!value) return 'End month is required.'
          return entry.from && value < entry.from ? 'End month must be after the start.' : ''
        },
      },
    ],
  },
  {
    id: 'certificates',
    title: 'Certification',
    item: 'Certificate',
    empty: 'No certificates added.',
    fields: [
      { name: 'name', label: 'Certificate name', check: required('Certificate name') },
      { name: 'issuer', label: 'Issued by' },
    ],
  },
  {
    id: 'skills',
    title: 'Skills',
    item: 'Skill',
    empty: 'No skills added.',
    fields: [{ name: 'name', label: 'Skill name', check: required('Skill name') }],
  },
  {
    id: 'languages',
    title: 'Language',
    item: 'Language',
    empty: 'No languages added.',
    fields: [
      { name: 'name', label: 'Language name', half: true, check: required('Language') },
      { name: 'level', label: 'Level', type: 'select', options: LANGUAGE_LEVELS, half: true, check: (value) => (value ? '' : 'Choose a level.') },
    ],
  },
  {
    id: 'references',
    title: 'References',
    item: 'Reference',
    empty: 'No references added. You can share them later.',
    fields: [
      { name: 'name', label: 'Name', check: required('Name') },
      { name: 'company', label: 'Company Name' },
      { name: 'phone', label: 'Contact Number', type: 'tel', check: optional(phone) },
      {
        name: 'email',
        label: 'Contact Email',
        type: 'email',
        check: (value, entry) => {
          if (value.trim()) return email(value)
          return entry.phone.trim() ? '' : 'Add a phone number or email.'
        },
      },
    ],
  },
]

let nextKey = 0
export const newEntry = (section) => ({
  key: ++nextKey,
  ...Object.fromEntries(section.fields.map(({ name, type }) => [name, type === 'checkbox' ? false : ''])),
})

export const emptyApplication = () => ({
  fullName: '',
  phone: '',
  location: '',
  cv: null,
  motivation: '',
  confirmed: false,
  ...Object.fromEntries(SECTIONS.map((section) => [section.id, section.min ? [newEntry(section)] : []])),
})

const PERSONAL_CHECKS = {
  fullName: required('Full name'),
  phone,
  location: required('Current location'),
  cv: (value) => (value ? '' : 'Upload your CV or resume.'),
  motivation: (value) => (value.length > MOTIVATION_MAX ? `Use up to ${MOTIVATION_MAX} characters.` : ''),
  confirmed: (value) => (value ? '' : 'Please confirm your information is accurate.'),
}

/** Errors keyed by field name, or "section.index.field" for repeating fields. */
export const validateApplication = (form) => {
  const errors = {}
  for (const [name, check] of Object.entries(PERSONAL_CHECKS)) {
    const message = check(form[name])
    if (message) errors[name] = message
  }
  for (const section of SECTIONS) {
    form[section.id].forEach((entry, index) => {
      for (const { name, check } of section.fields) {
        const message = check?.(entry[name], entry)
        if (message) errors[`${section.id}.${index}.${name}`] = message
      }
    })
  }
  return errors
}
