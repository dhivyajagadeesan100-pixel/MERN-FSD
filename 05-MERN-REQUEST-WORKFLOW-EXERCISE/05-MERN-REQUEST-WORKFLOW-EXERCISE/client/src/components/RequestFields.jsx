import { LOAN_TYPES } from '../utils/validators'

// The four editable fields, shared by the new form and the edit form
export default function RequestFields({ form, errors, onChange }) {
  const field = (name, label, input) => (
    <label>
      {label}
      {input({ name, value: form[name], onChange: (e) => onChange({ ...form, [name]: e.target.value }) })}
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </label>
  )

  return (
    <>
      {field('loanType', 'Loan type', (props) => (
        <select {...props}>
          <option value="">Choose one</option>
          {LOAN_TYPES.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      ))}
      {field('amount', 'Amount', (props) => <input type="number" {...props} />)}
      {field('tenureMonths', 'Tenure (months)', (props) => <input type="number" {...props} />)}
      {field('purpose', 'Purpose', (props) => <textarea rows="3" {...props} />)}
    </>
  )
}
