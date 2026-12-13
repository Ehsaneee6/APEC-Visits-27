import { useState } from 'react';
import './Form.css';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  university: '',
  faculty: '',
  year: '',
  major: '',
  program: '',
};

const universities = [
  'Ainshams University',
  'Helwan University',
  'Cairo University',
  'Nile University',
  'Suez University',
  'Al Azhar University',
  'Other',
];

const faculties = ['Faculty of Engineering', 'Faculty of Business', 'Faculty of Sciences', 'Other'];

const majors = [
  'Architecture',
  'Civil',
  'Computer',
  'Communication',
  'Electrical Power',
  'Energy',
  'Mechatronics',
  'Mechanical Power',
];

const years = ['Freshmen', 'Sophomore', 'Junior', 'Senior 1', 'Senior 2'];
const programs = ['Mainstream', 'Credit', 'أهلية'];

export default function Form() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const validateField = (field, value) => {
    if (field === 'name') return value.trim() ? '' : 'Please enter your name!';
    if (field === 'email') return value.trim() ? '' : 'Please enter your email!';
    if (field === 'phone') return /^\d{11}$/.test(value.trim()) ? '' : 'Please enter valid phone number!';
    if (['university', 'faculty', 'year', 'major', 'program'].includes(field)) {
      return value ? '' : 'Please select an option';
    }
    return '';
  };

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    Object.entries(form).forEach(([field, value]) => {
      const message = validateField(field, value);
      if (message) nextErrors[field] = message;
    });

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      console.log('Nexus intake submitted', form);
    }
  };

  const errorClass = (field) => (errors[field] ? 'input-error' : '');
  const errorText = (field, message) => (
    <div className={`error-message${errors[field] ? ' show' : ''}`} role="alert">
      {errors[field] || message}
    </div>
  );

  return (
    <section className="nexus-form-page" aria-label="Nexus intake form">
      <div className="stars" aria-hidden="true" />
      <div className="stars-b" aria-hidden="true" />

      <div className="rift-frame">
        <div className="rift-gap">
          <form className="rift-inner" onSubmit={handleSubmit} noValidate>
            <label htmlFor="name">Name</label>
            <input
              className={errorClass('name')}
              type="text"
              id="name"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              onBlur={(event) => setErrors((current) => ({ ...current, name: validateField('name', event.target.value) }))}
            />
            {errorText('name', 'Please enter your name!')}

            <label htmlFor="email">Email</label>
            <input
              className={errorClass('email')}
              type="email"
              id="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              onBlur={(event) => setErrors((current) => ({ ...current, email: validateField('email', event.target.value) }))}
            />
            {errorText('email', 'Please enter your email!')}

            <label htmlFor="phone">Phone</label>
            <input
              className={errorClass('phone')}
              type="tel"
              id="phone"
              placeholder="01234567890"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              onBlur={(event) => setErrors((current) => ({ ...current, phone: validateField('phone', event.target.value) }))}
            />
            {errorText('phone', 'Please enter valid phone number!')}

            <label htmlFor="university">University</label>
            <select
              className={errorClass('university')}
              id="university"
              name="university"
              value={form.university}
              onChange={(event) => updateField('university', event.target.value)}
            >
              <option value="">Select a university</option>
              {universities.map((university) => (
                <option key={university} value={university}>{university}</option>
              ))}
            </select>
            {errorText('university', 'Please select an option')}

            <label htmlFor="faculty">Faculty</label>
            <select
              className={errorClass('faculty')}
              id="faculty"
              name="faculty"
              value={form.faculty}
              onChange={(event) => updateField('faculty', event.target.value)}
            >
              <option value="">Select a faculty</option>
              {faculties.map((faculty) => (
                <option key={faculty} value={faculty}>{faculty}</option>
              ))}
            </select>
            {errorText('faculty', 'Please select an option')}

            <label htmlFor="year">Year</label>
            <select
              className={errorClass('year')}
              id="year"
              name="year"
              value={form.year}
              onChange={(event) => updateField('year', event.target.value)}
            >
              <option value="">Select a year</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
            {errorText('year', 'Please select an option')}

            <label htmlFor="program">Program</label>
            <select
              className={errorClass('program')}
              id="program"
              name="program"
              value={form.program}
              onChange={(event) => updateField('program', event.target.value)}
            >
              <option value="">Select a program</option>
              {programs.map((program) => (
                <option key={program} value={program}>{program}</option>
              ))}
            </select>
            {errorText('program', 'Please select an option')}

            <label htmlFor="major">Major</label>
            <select
              className={errorClass('major')}
              id="major"
              name="major"
              value={form.major}
              onChange={(event) => updateField('major', event.target.value)}
            >
              <option value="">Select a major</option>
              {majors.map((major) => (
                <option key={major} value={major}>{major}</option>
              ))}
            </select>
            {errorText('major', 'Please select an option')}

            <button type="submit" className="submit-btn">Book your slot</button>
          </form>
        </div>
      </div>
    </section>
  );
}
