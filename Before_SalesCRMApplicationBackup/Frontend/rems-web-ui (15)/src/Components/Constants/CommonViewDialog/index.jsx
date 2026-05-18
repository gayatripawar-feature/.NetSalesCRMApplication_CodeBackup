import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import GridPagination from "../GridPagination";
import Button from "../Button/index";

const CommonViewDialog = ({
  open,
  onClose,
  title,
  columnDefs,
  rowData,
  gridConfig,
  onGridReady,
  handleOnGridReady,
  isLoading,
  onPageChange,
  currentPage,
  pageSize,
  btntitle,
  onclick
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle className="dialog-title">
        {title}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ color: "#fff" }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ height: 600 }}>
        {onclick && btntitle && 
          <Button 
            onclick={onclick} 
            variant="outlined" 
            type="secondary" 
            title={btntitle} 
          />
        }
        {/* Dialog created for rendering table through Grid Pagination */}
        <GridPagination
          columnDefs={columnDefs}
          rowData={rowData}
          paginationMode="client"
          pageSize={pageSize}
          currentPage={currentPage}
          totalItems={rowData?.length || 0}
          gridConfig={gridConfig}
          onGridReady={onGridReady}
          handleOnGridReady={handleOnGridReady}
          isLoading={isLoading}
          onPageChange={onPageChange}
        />
      </DialogContent>
    </Dialog>
  );
};

export default CommonViewDialog;
