import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useState, useEffect } from "react";
import InputFormCreator from "../../Constants/InputFormCreator";
import { toast } from "react-toastify";
import CloseIcon from "@mui/icons-material/Close";
import { IconButton } from "@mui/material";
const EVENT_TYPES = ["Meeting", "Event", "Reminder"];
const Meeting = ({ open, onClose, selectedDate }) => {
  const [formData, setFormData] = useState({
    date: "",
    title: "",
    startTime: "",
    endTime: "",
    type: "",
    description: "",
  });
  // Sync date with selectedDate
  useEffect(() => {
    if (selectedDate) {
      setFormData((prev) => ({
        ...prev,
        date: selectedDate.toISOString().split("T")[0],
      }));
    }
  }, [selectedDate]);
  // Generic change handler
  const handleChange = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setFormData((prev) => ({ ...prev, [key]: value }));
  };
  const handleSave = async () => {
    try {
      const response = await fetch('/api/meetings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      if (!response.ok) throw new Error("Failed to save event");
      const data = await response.json();
      toast.success("Event saved successfully!");
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Please try again.");
    }
  };
  // Prepare the config for InputFormCreator
  const formConfig = {
    input: [
      {
        type: "date",
        label: "Date",
        name: "date",
        value: formData.date,
        onChange: handleChange("date"),
        required: "*",
      },
      {
        type: "input",
        label: "Title",
        name: "title",
        value: formData.title,
        onChange: handleChange("title"),
        required: "*",
      },

      {
        type: "dropdown",
        label: "Type",
        name: "type",
        list: EVENT_TYPES,
        defaultActive: EVENT_TYPES.indexOf(formData.type || ""),
        onChange: (v) =>
          setFormData((prev) => ({
            ...prev,
            type: v?.value ?? v,
          })),
        required: "*",
      },
      {
        type: "time",
        label: "Start Time",
        name: "startTime",
        value: formData.startTime,
        onChange: (e) => setFormData(prev => ({ ...prev, startTime: e.target.value })),
        required: "*",
        class: "time-field",
        errorMsg: ""
      },
      {
        type: "time",
        label: "End Time",
        name: "endTime",
        value: formData.endTime,
        onChange: (e) => setFormData(prev => ({ ...prev, endTime: e.target.value })),
        required: "*",
        class: "time-field",
        errorMsg: ""
      },
      {
        type: "textbox",
        label: "Notes",
        name: "description",
        value: formData.description,
        onChange: handleChange("description"),
      },
    ],
    button: [
      {
        type: "primary",
        label: "Cancel",
        onClick: onClose,
      },
      {
        type: "secondary",
        label: "Save Event",
        onClick: handleSave,
      },
    ],
  };
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle className="dialog-title">Quick Event  (Add an event,Meeting or Reminder)
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ color: "#fff" }}
          size="small"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent className="responsive-form">
        <div className="meeting-form-fields">
          <InputFormCreator form={formConfig} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Meeting;
