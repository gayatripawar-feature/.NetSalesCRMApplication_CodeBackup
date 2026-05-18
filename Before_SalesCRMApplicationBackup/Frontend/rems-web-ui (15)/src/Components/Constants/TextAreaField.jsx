import { useField } from "formik";
import React from "react";

/* All supported component props
{
  name: string;
  id?: string;
  label?: React.ReactNode;
  helpText?: React.ReactNode;
  excludeDecoration?: boolean;
} & React.InputHTMLAttributes<HTMLTextAreaElement>
*/

const TextAreaField = React.forwardRef((props, ref) => {
  const [field, meta] = useField(props);
  const { name, id, label, helpText, excludeDecoration, ...rest } = props;

  let className = "form-control";

  if (meta.touched) {
    if (meta.error) {
      className += " is-invalid";
    } else {
      className += " is-valid";
    }
  }

  const controlMarkup = (
    <>
      <textarea id={id || name} ref={ref} className={className} {...field} {...rest} />
      {helpText && <div className="form-text text-muted">{helpText}</div>}
      {meta.touched && meta.error ? <div className="invalid-feedback">{meta.error}</div> : null}
    </>
  );

  if (excludeDecoration) {
    return controlMarkup;
  }

  return (
    <div className="form-group">
      {label && (
        <label className="col-form-label" htmlFor={id || name}>
          {label}
        </label>
      )}
      {controlMarkup}
    </div>
  );
});

TextAreaField.defaultProps = {
  excludeDecoration: false,
};

TextAreaField.displayName = "TextAreaField";

export default TextAreaField;
