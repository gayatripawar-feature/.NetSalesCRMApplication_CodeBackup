import VisibilityIcon from "@mui/icons-material/Visibility";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Constants from "../../Constants";
import { FaEye } from "react-icons/fa";

const ViewIconRenderer = (props) => {
    const { data, colDef, context } = props;
    
    // Condition 2: Custom disable logic (optional)
    const isDisabled =
    colDef.disableCondition
      ? colDef.disableCondition(data)
      : false;

    // If no data → don’t show icon
    if (!data) return null;  // Safety check

    const handleClick = () => {
        if (context?.handleActionClick) {
            context.handleActionClick(colDef.actionType, data);
        }
    };

    const dynamicTitle = colDef?.viewTitle || (data?.isSectionRow ? "View Units" : "View Sections");

  return (
    <Tooltip title={dynamicTitle}>
      <span>
        <IconButton
          size="small"
          disabled={isDisabled}
          onClick={() =>
            context.handleActionClick(colDef.actionType, data)
          }
        >
          <FaEye
            style={{ display: "flex", justifyContent: "center", color: Constants.primaryColor }}
            fontSize="small"
            size={18} 
          />
        </IconButton>
      </span>
    </Tooltip>
  );
};

export default ViewIconRenderer;