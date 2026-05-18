import React, { Fragment } from 'react';
import './index.css';

const Modal = (props) => {
    
    const { 
        children,
        isOpen,
        title,
        modalClass = "",
        headerOverride,
        footerOverride,
        header,
        footer,
        onCloseClick,
        onCancel,
        onOkay,
        cancelText = "Cancel",
        okayText = "Submit",
        headerData
    } = props; 
    
	if (!isOpen) {
  	    return null
    }

	return (
    <div className="modalContainer">
      <div className="overlay"></div>
  	  <div className={`popupchart-modal ${modalClass}`}>
        <div className="header">
          {headerOverride ? (
            <Fragment>{header}</Fragment>
          ) : ( 
            <h3>{title ? title : ""}</h3>
          )}
  	    </div>
      
        <div className="content">
  	      {children}
        </div>
            <div className="footer">
            {
                footerOverride ? (
                    <Fragment>{footer}</Fragment>
                ) : (
                    <div className="controls">
                    {onCancel && <button onClick={onCancel}>{cancelText}</button>}
                    {onOkay && <button onClick={onOkay}>{okayText}</button>}
                    </div>
                )
            }
            </div>
      </div>
    </div>
  )
}

export default Modal
