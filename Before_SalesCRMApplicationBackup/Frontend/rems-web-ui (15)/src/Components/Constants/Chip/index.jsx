import './index.css';

const Chip = (props) =>{
    if(props.value){
        return (
            <div className='app-chip-container'>
                <div className='app-chip-body'>{props.value}</div>
                <div className='app-chip-close' onClick={e=>{props?.onCloseClick(e, props.index)}}>X</div>
            </div>
        )
    }
    return ""
}

export default Chip;