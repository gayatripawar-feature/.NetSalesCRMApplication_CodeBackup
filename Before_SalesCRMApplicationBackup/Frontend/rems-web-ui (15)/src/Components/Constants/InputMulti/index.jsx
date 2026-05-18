import { useEffect, useState } from 'react';
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
import Input from '../Input';
import Chip from '../Chip';
import './index.css';

const InputMulti = (props) =>{
    const [ inputValue, setInputValue ] = useState("");
    const [values, setValues] = useState([]);
    const [countrydrop, setCountrydrop] = useState('+1');
    useEffect(()=>{
        console.log("valuesvalues", values);
        if(props.values) {
            setValues(props.values);
        }
    },[props.values])

    const handleKeyDown = (e) =>{
        if (e.key === 'Enter') {
            if (props.type === 'input-multi-phone') {
                const countryJoin = countrydrop+' '+ e.target.value;
                props?.onChange([countryJoin, ...values])
                setValues([countryJoin, ...values]);
            }
            else {
                props?.onChange([e.target.value, ...values])
                setValues([e.target.value, ...values])
            }
            setInputValue("");
        }
    }

    const chipCloseClick = ( e, index ) =>{
        let newValues = values.filter(item => values.indexOf(item) !== index);
        props?.onChange(newValues);
        setValues(newValues);
    }

    return (
        <div className="app-form-container-item">
            <div>{props.label + ':'}</div>
            <div className='withValidation'>
              <div className="input-multi-comp-container">
                {props.type === 'input-multi-phone' ? (
                  <>
                    <PhoneInput
                      country={'us'}
                      value={countrydrop}
                      onChange={(phone) => {
                        console.log("countrydrop", phone);
                        setCountrydrop('+' + phone);
                      }}
                    />
                    <Input
                      value={inputValue}
                      onKeyDown={handleKeyDown}
                      onChange={(e) => {
                          const inputValue = e.target.value.replace(/[^0-9]/g, ''); // Remove non-numeric characters
                          
                          if (inputValue.length > 15) {
                              inputValue = inputValue.slice(0, 15); // Keep only the first 15 digits
                            }
                            setInputValue(inputValue);
                        
                      }}
                    />
                  </>
                ) : (
                  <Input
                    value={inputValue}
                    onKeyDown={handleKeyDown}
                    onChange={(e) => setInputValue(e.target.value)}
                  />
                )}
                {values.length > 0 ? (
                  <div className="input-multi-comp-value">
                    {values.map((value, index) => (
                      <Chip onCloseClick={chipCloseClick} value={value} index={index} />
                    ))}
                  </div>
                ) : (
                  <div className="input-multi-comp-value">Press Enter to add values</div>
                )}
              </div>
              <p className="errorMsg">{props.errorMsg}</p>
            </div>
        </div>
    )
}

export default InputMulti