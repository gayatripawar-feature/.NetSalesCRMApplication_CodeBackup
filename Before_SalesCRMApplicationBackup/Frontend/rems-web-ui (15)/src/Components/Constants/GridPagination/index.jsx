
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import './index.css';
import { useTranslation } from "react-i18next";
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
// Use the correct import based on your project structure
import Loader from "../../Constants/Loader";

const GridPagination = ({
    // --- Common Grid Props ---
    columnDefs: propColumnDefs,
    rowData: propRowData,
    defaultColDef: parentDefaultColDef,
    onGridReady: parentOnGridReady,
    onCellClicked,
    isLoading,

    // --- Pagination Mode ---
    paginationMode = 'client',

    // --- Client-Side Specific Props (Legacy Support) ---
    gridData, // Destructure the legacy gridData prop

    // --- Server-Side Specific Props ---
    totalItems = 0,
    currentPage: serverCurrentPage = 0,
    pageSize = 10,
    onPageChange,
    masterDetail,
    detailCellRendererParams,
    ViewIconRenderer,
    context,
    StatusToggleRenderer

}) => {

    const gridRef = useRef();
    const [t] = useTranslation();
    const [gridApi, setGridApi] = useState(null);
    const [gridReady, setGridReady] = useState(false);

    // --- Internal State for Client-Side Pagination ---
    const [clientCurrentPage, setClientCurrentPage] = useState(0);
    const [clientTotalPages, setClientTotalPages] = useState(0);
    const [clientRowCount, setClientRowCount] = useState(0);

    // --- Determine effective props based on mode ---
    // Use direct props if available, otherwise fallback to legacy gridData prop
    const columnDefs = propColumnDefs ?? gridData?.columnDefs; // Now gridData is defined from props
    const rowData = propRowData ?? (Array.isArray(gridData?.rowData) ? gridData?.rowData : []);       // Now gridData is defined from props
    //console.log("GridPagination effective props:", { columnDefs, rowData });
    // --- Default Column Def ---
    // HTML-aware cell renderer: safely render simple HTML like <br/>
    const htmlAwareCellRenderer = useCallback((params) => {
        const value = params.valueFormatted ?? params.value;
        if (value == null) return '';
        if (typeof value === 'string' && /<\s*br\s*\/?\s*>|<[^>]+>/.test(value)) {
            // Render basic HTML content; caller responsible for data source
            return (
                <span
                    style={{ whiteSpace: 'normal', lineHeight: '1.4' }}
                    dangerouslySetInnerHTML={{ __html: value }}
                />
            );
        }
        return String(value);
    }, []);

    const defaultColDef = useMemo(() => ({
        sortable: true,
        resizable: true, // Enable column resizing
        enableRowGroup: true,
        enablePivot: true,
        enableValue: true,
        suppressMovable: false, // Allow column drag
        wrapText: true,
        autoHeight: true,
        cellRenderer: htmlAwareCellRenderer,
        // Allow parent to override any defaults
        ...(parentDefaultColDef || {})
    }), [parentDefaultColDef, htmlAwareCellRenderer]);
    //console.log("GridPagination defaultColDef:", defaultColDef);
    // --- Grid Ready Handler ---
    const handleOnGridReady = useCallback((params) => {
        //console.log("AG Grid Row Data:", params.api.getDisplayedRowCount());
        setGridApi(params.api);
        setGridReady(true);
        if (parentOnGridReady) {
            parentOnGridReady(params); // Forward to parent
        }
        // Update client-side pagination state if in client mode
        if (paginationMode === 'client' && params.api) {
            // Ensure rowData is available before accessing pagination API
            if (rowData && rowData.length > 0) {
                setClientCurrentPage(params.api.paginationGetCurrentPage());
                setClientTotalPages(params.api.paginationGetTotalPages());
                setClientRowCount(params.api.paginationGetRowCount());
            } else {
                setClientCurrentPage(0);
                setClientTotalPages(0);
                setClientRowCount(0);
            }
        }
    }, [parentOnGridReady, paginationMode, rowData]); // Added rowData dependency

    // --- Pagination State Update Handler (Client-Side) ---
    const onPaginationChanged = useCallback(() => {
        if (paginationMode === 'client' && gridApi) {
            setClientCurrentPage(gridApi.paginationGetCurrentPage());
            setClientTotalPages(gridApi.paginationGetTotalPages());
            setClientRowCount(gridApi.paginationGetRowCount());
        }
        // Server-side pagination state is updated via props
    }, [paginationMode, gridApi]);

    // --- Client-Side Navigation ---
    const onBtNextClient = useCallback(() => {
        if (gridApi) {
            gridApi.paginationGoToNextPage();
        }
    }, [gridApi]);

    const onBtPreviousClient = useCallback(() => {
        if (gridApi) {
            gridApi.paginationGoToPreviousPage();
        }
    }, [gridApi]);

    const onBtPageClient = useCallback((page) => {
        if (gridApi) {
            gridApi.paginationGoToPage(page);
        }
    }, [gridApi]);

    // --- Server-Side Navigation ---
    const totalServerPages = useMemo(() => {
        return totalItems > 0 ? Math.ceil(totalItems / pageSize) : 0;
    }, [totalItems, pageSize]);

    const onBtNextServer = useCallback(() => {
        if (serverCurrentPage < totalServerPages - 1 && onPageChange && !isLoading) {
            onPageChange(serverCurrentPage + 1);
        }
    }, [serverCurrentPage, totalServerPages, onPageChange, isLoading]);

    const onBtPreviousServer = useCallback(() => {
        if (serverCurrentPage > 0 && onPageChange && !isLoading) {
            onPageChange(serverCurrentPage - 1);
        }
    }, [serverCurrentPage, onPageChange, isLoading]);

    const onBtPageServer = useCallback((page) => {
        if (page >= 0 && page < totalServerPages && page !== serverCurrentPage && onPageChange && !isLoading) {
            onPageChange(page);
        }
    }, [totalServerPages, serverCurrentPage, onPageChange, isLoading]);

    // --- Determine which values/handlers to use based on mode ---
    const isServerMode = paginationMode === 'server';
    const currentPage = isServerMode ? serverCurrentPage : clientCurrentPage;
    const totalPages = isServerMode ? totalServerPages : clientTotalPages;
    const rowCount = isServerMode ? totalItems : clientRowCount;

    const handleNext = isServerMode ? onBtNextServer : onBtNextClient;
    const handlePrevious = isServerMode ? onBtPreviousServer : onBtPreviousClient;
    const handleGoToPage = isServerMode ? onBtPageServer : onBtPageClient;

    // --- Calculate Summary Text ---
    const startItem = rowCount === 0 ? 0 : currentPage * pageSize + 1;
    const endItemClient = Math.min((currentPage + 1) * pageSize, rowCount);
    const endItemServer = Math.min((currentPage + 1) * pageSize, totalItems);
    const endItem = isServerMode ? endItemServer : endItemClient;
    // Use translated summary and loading strings (interpolated)
    const summaryText = (typeof startItem === 'number' && typeof endItem === 'number' && typeof rowCount === 'number')
        ? t('pagination.summary', { start: startItem, end: endItem, total: rowCount })
        : t('loading');


    // Optional: Auto-size columns
    useEffect(() => {
        if (gridApi && rowData?.length > 0) {
            // gridApi.sizeColumnsToFit(); // Adjust as needed
            gridApi.setGridOption('rowData', rowData);
        }
    }, [gridApi, rowData]);

    // Add safety check for columnDefs before rendering AgGridReact
    if (!columnDefs) {
        //console.error("GridPagination: columnDefs are undefined. Check props passed from parent.");
        // Optionally render a localized placeholder or null
        return <div>{t('grid.columnsNotConfigured', 'Error: Grid columns not configured.')}</div>;
    }

    // console.log("GridPagination props:", { columnDefs, rowData, paginationMode, totalPages, currentPage });
    //console.log("GridPagination state:", { gridReady, isLoading });
    //console.log("GridPagination columnDefs =, rowData =", columnDefs, rowData);
    //console.log("FINAL rowData length:", rowData?.length);

    return (
        <div className="grid-with-pagination-container" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* --- AG Grid --- */}
            <div
                className="ag-theme-alpine"
                style={{
                    flexGrow: 1,
                    width: '100%',
                    position: 'relative',
                    minHeight: '520px',
                    backgroundColor: '#fff'
                }}
            >
                {/* Optional Loading Overlay */}
                {isLoading && (
                    <div style={{
                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(255, 255, 255, 0.7)', zIndex: 10,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        {/* Use the correct Loader/Spinner import */}
                        <Loader />
                    </div>
                )}
                
                <AgGridReact
                    ref={gridRef}
                    // Grid Data & Columns
                    columnDefs={columnDefs} // Ensure this is not undefined
                    rowData={rowData}
                    defaultColDef={defaultColDef}
                    headerHeight={40}
                    rowHeight={40}
                    // Grid Options
                    suppressRowClickSelection={true}
                    animateRows={true}
                    rowDragManaged={true} // Enable row drag management
                    rowDragMultiRow={true} // Allow multi-row drag
                    // Event Handlers
                    onCellClicked={onCellClicked}
                    onGridReady={handleOnGridReady}
                    // --- Conditional Pagination ---
                    pagination={!isServerMode}
                    paginationPageSize={pageSize}
                    suppressPaginationPanel={true}
                    onPaginationChanged={onPaginationChanged}
                    singleClickEdit={true}
                    frameworkComponents={{
                        ViewIconRenderer: ViewIconRenderer,
                        StatusToggleRenderer: StatusToggleRenderer
                    }}
                    context={context || {}}
                />
            </div>

            {/* --- Custom Pagination Controls --- */}
            {(gridReady || isServerMode) && totalPages > 0 && (
                <div className="pagination-control">
                    <span className="summary">{summaryText}</span>
                    <div className="pagination-controller">
                        <button
                            disabled={currentPage === 0 || isLoading}
                            className="pagination-controller-app-button"
                            onClick={handlePrevious}
                        >
                            {t("previous")}
                        </button>
                        <div className='pagination_numbers'>
                            {[...Array(Number.isFinite(totalPages) && totalPages > 0 ? totalPages : 0)].map((_, i) => {
                                const showPage = i === 0 || i === totalPages - 1 || Math.abs(i - currentPage) <= 1;
                                const showLeftEllipsis = i === 1 && currentPage > 2;
                                const showRightEllipsis = i === totalPages - 2 && currentPage < totalPages - 3;

                                if (showPage) {
                                    return (
                                        <span
                                            className={i === currentPage ? "circle" : "regular"}
                                            key={i}
                                            onClick={() => !isLoading && handleGoToPage(i)}
                                            style={{ cursor: isLoading ? 'default' : 'pointer', minWidth: '2em', textAlign: 'center', padding: '0 4px' }}
                                        >
                                            {i + 1}
                                        </span>
                                    );
                                } else if (showLeftEllipsis || showRightEllipsis) {
                                    return <span className="dots" key={`dots-${i}`}>...</span>;
                                }
                                return null;
                            })}
                        </div>
                        <button
                            disabled={currentPage === totalPages - 1 || isLoading}
                            className="pagination-controller-app-button"
                            onClick={handleNext}
                        >
                            {t("next")}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GridPagination;
