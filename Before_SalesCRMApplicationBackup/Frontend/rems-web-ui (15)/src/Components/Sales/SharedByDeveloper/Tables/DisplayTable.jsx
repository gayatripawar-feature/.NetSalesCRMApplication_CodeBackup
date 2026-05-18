import GridPagination from "../../../Constants/GridPagination";
import {formatDate} from "../../../Constants/Utils/index";

const DisplayTable = ({
    rowData = [],
    page,
    pageSize,
    totalItems,
    isLoading,
    gridConfig,
    onGridReady,
    handleOnGridReady,
    onPageChange,
    onView,
}) => {
 const columnDefs = [
        { headerName: "TIMESTAMP", field: "timestamp", width: 180, valueFormatter: (p) => formatDate(p.value) },
        { headerName: "FIRM NAME", field: "firmName", width: 200 },
        { headerName: "PROJECT NAME", field: "projectName", width: 200 },
        { headerName: "PROJECT ADDRESS", field: "projectAddress", width: 220 },
        { headerName: "OLD SURVEY NUMBER", field: "oldSurveyNumber", width: 200 },
        { headerName: "NEW SURVEY NUMBER", field: "newSurveyNumber", width: 200 },
        { headerName: "VILLAGE", field: "village", width: 160 },
        { headerName: "TALUKA", field: "taluka", width: 160 },
        { headerName: "DISTRICT", field: "district", width: 160 },
        { headerName: "SANCTION AUTHORITY", field: "sanctionAuthority", width: 220 },
        { headerName: "EAST", field: "east", width: 120 },
        { headerName: "WEST", field: "west", width: 120 },
        { headerName: "NORTH", field: "north", width: 120 },
        { headerName: "SOUTH", field: "south", width: 120 },
        { headerName: "LATITUDE", field: "latitude", width: 160 },
        { headerName: "LONGITUDE", field: "longitude", width: 160 },
        { headerName: "LANDMARK", field: "landmark", width: 200 },
        { headerName: "PHASE NO", field: "phaseNo", width: 120 },
        { headerName: "WING NO", field: "wingNo", width: 120 },
        { headerName: "MAHARERA NO", field: "mahareraNo", width: 180 },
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

export default DisplayTable;
