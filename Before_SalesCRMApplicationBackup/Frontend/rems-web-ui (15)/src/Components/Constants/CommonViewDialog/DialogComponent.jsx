import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Button from "../Button/index";
import "./DialogComponent.css";

const DialogComponent = ({
  open,
  onClose,
  title,
  cancelText,
  submitText,
  onSubmit,
  children,
  disableSubmit=false
}) => {
  return (
    <Dialog open={open} onClose={onClose} classes={{ paper: "custom-dialog-paper" }}>
      <DialogTitle className="dialog-title">
        {title}
        <IconButton 
          aria-label="close"
          onClick={onClose}
          className="icon-button"
          sx={{ color: "#fff" }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers className="dialog-content">
        {children}
      </DialogContent>
      
        <DialogActions className="dialog-actions">
            <Button 
            onclick={onClose} 
            variant="outlined" 
            type="primary" 
            title={cancelText} 
            />          

            <Button
            onclick={onSubmit}
            variant="contained"
            type="secondary"
            title={submitText}
            disabled={disableSubmit}
            />
        </DialogActions>                               
    </Dialog>
  );
};

export default DialogComponent;
