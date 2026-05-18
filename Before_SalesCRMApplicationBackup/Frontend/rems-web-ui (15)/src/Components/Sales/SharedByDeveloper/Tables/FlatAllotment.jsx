import GridPagination from "../../../Constants/GridPagination";
import {formatDate} from "../../../Constants/Utils/index";

const FlatAllotment = ({
    rowData = [],
    page,
    pageSize,
    totalItems,
    isLoading,
    gridConfig,
    onGridReady,
    handleOnGridReady,
    onPageChange,
}) => {
  const columnDefs = [
        {
            headerName: "TIMESTAMP",
            field: "timestamp",
            width: 180,
            valueFormatter: (p) => formatDate(p.value)
        },
        {
            headerName: "PROJECT NAME",
            field: "projectName",
            width: 200,
        },
        {
            headerName: "NAME",
            field: "landownerName",
            width: 180,
        },
        {
            headerName: "MOBILE NO",
            field: "mobileNo",
            width: 160,
        },
        {
            headerName: "NO. OF FLATS ALLOTED",
            field: "noOfFlatsAlloted",
            width: 220,
        },
        {
            headerName: "RERA CARPET AREA",
            field: "reraCarpetArea",
            width: 200,
        },
        {
            headerName: "WING",
            field: "wing",
            width: 120,
        },
        {
            headerName: "FLAT NO.",
            field: "flatNo",
            width: 140,
        },
        {
            headerName: "TYPE OF FLAT",
            field: "typeOfFlat",
            width: 160,
        },
    ];

    return (
        <div className="grid-wrapper">
            <GridPagination
                columnDefs={columnDefs}
                rowData={rowData}
                currentPage={page}
                pageSize={pageSize}
                totalItems={totalItems}
                gridConfig={gridConfig}
                onGridReady={onGridReady}
                handleOnGridReady={handleOnGridReady}
                isLoading={isLoading}
                paginationMode="server"
                onPageChange={onPageChange}
            />
        </div>
    );
};

export default FlatAllotment;
