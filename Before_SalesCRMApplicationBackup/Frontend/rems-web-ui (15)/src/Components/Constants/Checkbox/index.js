import './index.css';

const CheckBox = (props) =>{
    return (
        <label className="app-checkbox">
            <input type="checkbox" name="checkbox-checked" checked={props.checked ? props.checked : false} onChange={props?.onChange}/>
            {props.label}
        </label>
    )
}

export default CheckBox