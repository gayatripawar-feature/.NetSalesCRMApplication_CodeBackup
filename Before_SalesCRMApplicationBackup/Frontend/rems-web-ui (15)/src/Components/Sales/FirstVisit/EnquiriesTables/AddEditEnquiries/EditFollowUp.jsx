import React, { useEffect, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { validateFollowupForm, validateFollowupField, INITIAL_FOLLOWUP_ERRORS, isFollowupFormValid } from "../../Utills/FollowUpValidators"
import InputFormCreator from "../../../../Constants/InputFormCreator";
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
// import { STATUS_LIST, LOST_STATUS_LIST } from "../../Utills/TabConfig";
import { VISIT_STATUS_LIST, VISIT_LOST_STATUS_LIST, UNDEFINED } from "../../../../Constants";
const EditFollowUp = ({
	open,
	onClose,
	fullScreen = false,
	isMobile = false,
	initialData = null,
	onSubmit,
	title = "Edit Follow Up",
}) => {
	const [formData, setFormData] = useState({
		enquiryNo: "",
		name: "",
		remark: "",
		visitType: "",
		status: "",
		nextFollowUp: "",
		visitScheduledDate: "",
	});
	const [showNextFollowUpEdit, setShowNextFollowUpEdit] = useState(false);
	const [showVisitScheduledDateEdit, setShowVisitScheduledDateEdit] = useState(false);
	const [formErrors, setFormErrors] = useState({ ...INITIAL_FOLLOWUP_ERRORS });


	useEffect(() => {
		if (open) {
			setFormData({
				enquiryNo: initialData?.enquiryNo ?? String(initialData?.id ?? ""),
				name: initialData?.name ?? "",
				remark: "",
				visitType: "",
				status: "",
				nextFollowUp: "",
				visitScheduledDate: "",
			});
			const statusVal = initialData?.status ?? "";
			const nextFollowUpStatuses = ["Follow up", "Unreachable", "Not answered", "Callback request"];
			const visitScheduledStatuses = ["Re-visit", "Visit postponed"];
			setShowNextFollowUpEdit(nextFollowUpStatuses.includes(statusVal));
			setShowVisitScheduledDateEdit(visitScheduledStatuses.includes(statusVal));
		}
	}, [open, initialData]);

	const handleSubmit = async () => {
		const errors = validateFollowupForm(formData);
		if (!isFollowupFormValid(errors)) {
			setFormErrors(errors); // store errors to show inline
			return; // stop submission
		}
		if (onSubmit) onSubmit(formData);
		onClose && onClose();
	};


	// Dynamic status list
	const getStatusList = () => {
		if (formData.visitType === "undefined") {
			return UNDEFINED;
		}
		else if (formData.visitType === "lost") {
			return VISIT_LOST_STATUS_LIST;
		}
		else {
			return VISIT_STATUS_LIST;
		}		
	};
	// ------------------- FIXED BASE INPUTS -------------------
	const baseInputs = [
		{
			type: "input",
			label: "Enquiry No",
			name: "enquiryNo",
			value: formData.enquiryNo,
			onChange: (e) => setFormData((p) => ({ ...p, enquiryNo: e.target?.value ?? e })),
			required: "*",
		},
		{
			type: "input",
			label: "Name",
			name: "name",
			value: formData.name,
			onChange: (e) => setFormData((p) => ({ ...p, name: e.target?.value ?? e })),
		},

		{
			type: "dropdown",
			label: "Visit Type",
			name: "visitType",
			list: ["hot", "warm", "cold", "lost", "undefined"],
			value: formData.visitType,
			required: "*",
			onChange: (val) => {
				const value = val?.target?.value ?? val;
				setFormData((p) => ({ ...p, visitType: String(value) }));
			},
		},
		{
			type: "dropdown",
			label: "Status",
			name: "status",
			list: getStatusList(),
			required: "*",
			value: formData.status,
			onChange: (val) => {
				const value = val?.target?.value ?? val;
				setFormData((p) => ({ ...p, status: String(value) }));
				// validate this field immediately
				setFormErrors((prev) => ({
					...prev,
					status: validateFollowupField("status", value, value),
				}));
			},
			errorMsg: formErrors.status,
		},

	];

	// ------------------- EXTRA INPUTS -------------------
	const inputs = [...baseInputs];

	if (formData.status == "Follow up" || formData.status == "Unreachable" || formData.status == "Not answered" || formData.status == "Callback request") {
		inputs.push({
			type: "date",
			label: "Next Follow Up",
			name: "nextFollowUp",
			required: "*",
			value: formData.nextFollowUp,
			onChange: (e) => setFormData((p) => ({ ...p, nextFollowUp: e.target?.value ?? e })),
			errorMsg: formErrors.nextFollowUp,
		});
	}

	if (formData.status == "Re-visit Scheduled" || formData.status == "Visit postponed") {
		inputs.push({
			type: "date",
			label: "Visit Scheduled Date",
			name: "visitScheduledDate",
			required: "*",
			value: formData.visitScheduledDate,
			onChange: (e) => setFormData((p) => ({ ...p, visitScheduledDate: e.target?.value ?? e })),
			errorMsg: formErrors.visitScheduledDate,
		});
	}
	inputs.push({
		type: "input",
		label: "Remark",
		name: "remark",
		value: formData.remark,
		onChange: (e) =>
			setFormData((p) => ({ ...p, remark: e.target?.value ?? e })),
	});

	const form = {
		input: inputs,
		button: [
			{ type: "primary", label: "Cancel", onClick: () => onClose && onClose() },
			{ type: "secondary", label: "Update", onClick: handleSubmit },
		],
	};

	return (
		<Dialog
			open={open}
			onClose={(event, reason) => {
				if (reason === "backdropClick" || reason === "escapeKeyDown") return;
				onClose && onClose();
			}}
			fullWidth
			maxWidth="md"
			fullScreen={fullScreen || isMobile}
			scroll="paper"
		>
			<DialogTitle className="dialog-title">
				{title}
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
				<InputFormCreator form={form} />
			</DialogContent>
			<DialogActions />
		</Dialog>
	);
};

export default EditFollowUp;
