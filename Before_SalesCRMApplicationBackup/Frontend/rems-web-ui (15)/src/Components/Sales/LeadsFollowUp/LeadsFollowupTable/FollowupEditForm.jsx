import InputFormCreator from '../../../Constants/InputFormCreator';
import { Dialog, DialogTitle, DialogContent, useTheme, useMediaQuery } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import { lostStatusList, leadTypeList, statusList, UNDEFINED } from '../../../Constants';
const FollowupEditForm = ({ editFormData, setEditFormData, errors, onFieldChange, onSave, onCancel, setVisitDoneModalOpen, open }) => {
 

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    const handleChange = (key) => (e) => {
        const value = e && e.target !== undefined ? e.target.value : e;
        setEditFormData((prev) => ({ ...prev, [key]: value }));
    };

    const onStatusChange = (e) => {
        const newStatus = e.target.value;
        setEditFormData((prev) => ({ ...prev, status: newStatus }));
        if (newStatus === 'Visit Done') {
            setVisitDoneModalOpen && setVisitDoneModalOpen(true);
        }
    };

    const getStatusList = () => {
        if (editFormData?.leadType === 'Lost') {
            return lostStatusList;
        }
        else if (editFormData?.leadType === 'Undefined') {
            return UNDEFINED;
        }
        return statusList;
    };



    const form = {
        input: [
            {
                type: 'input',
                label: 'Lead No.',
                name: 'id',
                value: editFormData?.id || '',
                onChange: handleChange('id'),
            },
            {
                type: 'input',
                label: 'Name',
                name: 'name',
                value: editFormData?.name || '',
                onChange: handleChange('name'),
            },
            {
                type: 'dropdown',
                label: 'Lead Type',
                name: 'leadType',
                list: leadTypeList,
                required: '*',
                onChange: (v) => {
                    const value = v.value ?? v;
                    onFieldChange("leadType", value);
                    if (value === "Lost") {
                        onFieldChange("status", "");
                        //setFormErrors(prev => ({ ...prev, status: "" }));
                    }

                },

                errorMsg: errors?.leadType,
            },
            {
                type: 'dropdown',
                label: 'Status',
                list: getStatusList(),
                required: '*',
                onChange: (v) => {
                    const value = v.value ?? v;
                    onFieldChange("status", value);
                    if (value === 'Visit Done') {
                        setVisitDoneModalOpen?.(true);
                    }
                },
                errorMsg: errors?.status,
                helperText: errors?.status,
            },

            // conditional fields - 
            ...(editFormData?.status === 'Visit Scheduled'
                ? [
                    {
                        type: 'date',
                        label: 'Visit Scheduled Date',
                        inputType: 'datetime-local',
                        value: editFormData?.visitScheduledDate || '',
                        required: '*',
                        onChange: (v) =>
                            onFieldChange(
                                "visitScheduledDate",
                                v?.target?.value ?? v
                            ),
                        errorMsg: errors?.visitScheduledDate,
                        helperText: errors?.visitScheduledDate,
                    }
                ]
                : []),


            ...(editFormData?.status === 'Follow Up'
                ? [{
                    type: 'date',
                    label: 'Next Follow Up Date',
                    value: editFormData?.nextFollowUpDate || '',
                    required: '*',
                    onChange: (v) =>
                        onFieldChange(
                            "nextFollowUpDate",
                            v?.target?.value ?? v
                        ),
                    errorMsg: errors?.nextFollowUpDate,
                    helperText: errors?.nextFollowUpDate,
                }]
                : []),

            {
                type: 'input',
                label: 'Remark',
                name: 'remark',
                value: editFormData?.remark || '',
                onChange: (e) =>
                    onFieldChange("remark", e.target.value),
                errorMsg: errors?.remark,
                helperText: errors?.remark,
            }
        ],
        button: [
            {
                type: 'primary',
                label: 'Cancel',
                onClick: onCancel
            },
            {
                type: 'secondary',
                label: 'Update',
                onClick: onSave
            }
        ]
    };
    return (
        <Dialog open={open} fullWidth maxWidth="md" fullScreen={isMobile}
            onClose={(event, reason) => {
                if (reason === "backdropClick" || reason === "escapeKeyDown") {
                    return;
                }
                onCancel();
            }}
        >
            <DialogTitle className="dialog-title" >
                Add Followup
                <IconButton
                    aria-label="close"
                    onClick={onCancel}
                    sx={{ color: "#fff" }}
                    size="small"
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent className="responsive-form">
                <InputFormCreator form={form} />
            </DialogContent>
        </Dialog>
    );
};

export default FollowupEditForm;
