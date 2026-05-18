import './index.css';

const Button = (props) =>{
    const {
        title,
        onclick,
        disabled,
        type
    } = props;
    return (
        <button 
            className = {`app-button app-${type ? type : 'default'}`}
            onClick = {onclick}
            disabled= {disabled}
        >
            {title}
        </button>
    )
}

export default Button;
