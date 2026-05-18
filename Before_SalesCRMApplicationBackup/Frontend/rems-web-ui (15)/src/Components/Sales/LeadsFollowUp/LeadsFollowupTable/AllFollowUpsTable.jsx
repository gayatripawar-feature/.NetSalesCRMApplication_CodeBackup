import React, { useState, useEffect, useMemo } from 'react';
import GridPagination from '../../../Constants/GridPagination';
import { formatDate } from '../../../Constants/Utils/index.jsx';
import TooltipCell from '../../../Constants/TooltipCell/index.jsx';

const AllFollowUpsTable = ({data, currentPage = 0, pageSize = 10, totalItems, onPageChange  }) => {
    const [rows, setRows] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    useEffect(() => {    
        if (!data || !data.length) return;
            setLoading(true);      
            setRows(data.map(r => ({
                ...r,
                type: r.leadEnagagements?.[0]?.type || "-",
                lastFollowUp: r.lastFollowUpRaw ? formatDate(r.lastFollowUpRaw) : '-',
                nextFollowUp: r.nextFollowUpRaw ? formatDate(r.nextFollowUpRaw) : '-',
            })));
            setTotal(totalItems);
            setLoading(false);       
    }, [data]);

    const columnDefs = useMemo(() => [
        {
            headerName: 'TIMESTAMP', field: 'timestamp', sortable: true,
            valueGetter: (p) => p.data?.lastUpdatedAt ? formatDate(p.data.lastUpdatedAt) : '-', width: 170
        },
        { headerName: 'LEAD NO', field: 'leadNo', sortable: true, filter: true, width: 120 },
        { headerName: 'NAME', field: 'name', sortable: true, filter: true },
        { headerName: 'MOBILE NO.', field: 'phone', sortable: true,  cellRenderer: (params) => <TooltipCell value={params.value} /> },
        { headerName: 'EMAIL', field: 'email', sortable: true },
        { headerName: 'LAST FOLLOW UP', field: 'lastFollowUp', sortable: true, width: 180 },
        { headerName: 'NEXT FOLLOW UP', field: 'nextFollowUp', sortable: true, width: 180 },
        { headerName: 'STATUS', field: 'status', sortable: true },
        { headerName: "LEAD TYPE", field: "type", sortable: true, width: 120 },
        {
            headerName: 'REMARK',
            field: 'remark',
            sortable: false,
            width: 220,
            cellRenderer: (params) => (
                <TooltipCell value={params.value} />
            ),
        },
        { headerName: 'LOOKING FOR?', field: 'interest', sortable: true, width: 130 },
        { headerName: 'SOURCE NAME', field: 'source', sortable: true, width: 160 },
    ], []);
    
    return (
        <div className="grid-wrapper">
            <GridPagination
                columnDefs={columnDefs}
                rowData={rows}
                pageSize={pageSize}
                currentPage={currentPage}
                totalItems={total}
                paginationMode="server"
                onPageChange={onPageChange}
                isLoading={loading}
            />
        </div>
    );
};

export default AllFollowUpsTable;