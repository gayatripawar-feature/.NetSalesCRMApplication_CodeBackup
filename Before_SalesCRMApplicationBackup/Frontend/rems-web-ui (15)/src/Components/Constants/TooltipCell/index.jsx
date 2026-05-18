import { Tooltip } from '@mui/material';
import './index.css';

const TooltipCell = ({ value }) => {
    if (!value || value === '-') return <span>-</span>;
 return (
        <Tooltip
            title={<span className="tooltip-content">{value}</span>}
            arrow
            placement="top"
        >
            <span className="tooltip-cell">
                {value}
            </span>
        </Tooltip>
    );
};

export default TooltipCell;
