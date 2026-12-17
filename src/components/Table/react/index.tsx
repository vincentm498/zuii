import { forwardRef, useMemo, useState, useCallback, useEffect, useRef, useContext } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry, GridApi } from 'ag-grid-community';
import { processColumnDefs, getLocaleText, TableOptions, RowData, ColumnDef } from '../js/table';
import { TablePagination } from './TablePagination';
import { ContextMenuContext } from '../../Context-menu/react/context';
import '../style/index.scss';

// Enregistrement des modules Ag-Grid
ModuleRegistry.registerModules([AllCommunityModule]);

/**
 * Propriétés du composant Table.
 */
interface Props extends TableOptions {
	// Hérite de toutes les propriétés de TableOptions
}

/**
 * Composant Table utilisant Ag-Grid.
 *
 * @param {Props} props - Les propriétés du composant.
 * @returns {JSX.Element} Le rendu du composant.
 */
export const Table = forwardRef<AgGridReact, Props>(({
	rowData,
	columnDefs = [],
	theme = "ag-theme-alpine",
	className = "",
	selectable = false,
	pagination = false,
	paginationPageSize = 10,
	pageSizeOptions,
	resizable = false,
	copyable = true,
	locale = 'fr',
	selectionColumnDef,
	rowClassRules,
	rowModelType,
	datasource,
	cacheBlockSize,
	maxBlocksInCache = 1,
	onGridReady,
	sortable = false,
	icons,
	emptyRowsHeight = '2rem',
	rowHeight = 25,
	getRowHeight,
	isRowSelectable,
	autoHeight = true,
	onSortChanged,
	onSelectionChanged,
	onRowClicked,
	onRowDoubleClicked,
	onCellContextMenu,
	getRowClass,
	getRowId,
	postSortRows,
	groupDisplayType,
	groupDefaultExpanded,
	autoGroupColumnDef,
	groupRowRenderer,
	groupRowRendererParams,
	suppressAggFuncInHeader,
	isFullWidthRow,
	fullWidthCellRenderer,
	headerHeight,
	groupHeaderHeight,
	floatingFiltersHeight,
	fullWidthCellRendererParams,
	paginationMode = 'client',
	currentPage = 0,
	totalRows = 0,
	onPageChange: onServerPageChange,
	onPageSizeChange: onServerPageSizeChange,
}, ref) => {
	const baseClass = "datagrid";
	const wrapperClass = `${baseClass} ${theme} ${className}`.trim();
	const containerRef = useRef<HTMLDivElement>(null);
	const enregistrerResolveurContextMenu = useContext(ContextMenuContext);
	const gridApiContextMenuRef = useRef<GridApi | null>(null);

	useEffect(() => {
		if (!enregistrerResolveurContextMenu) {
			return;
		}

		return enregistrerResolveurContextMenu((cible) => {
			const element = cible instanceof Element ? cible : null;
			const ligne = element?.closest('.ag-row');
			const api = gridApiContextMenuRef.current;

			if (!ligne || !api || !containerRef.current?.contains(ligne)) {
				return null;
			}

			const node = api.getRowNode(ligne.getAttribute('row-id') ?? '');

			if (!node?.data) {
				return null;
			}

			const colId = element?.closest('.ag-cell')?.getAttribute('col-id');
			const column = colId ? api.getColumn(colId) : null;

			return {
				data: node.data,
				node,
				column,
				value: column ? api.getCellValue({ rowNode: node, colKey: column }) : undefined,
			};
		});
	}, [enregistrerResolveurContextMenu]);

	const [gridApi, setGridApi] = useState<GridApi | null>(null);
	const [paginationState, setPaginationState] = useState({
		currentPage: 0,
		totalPages: 0,
		pageSize: paginationPageSize,
		totalRows: 0,
	});

	const isServer = paginationMode === 'server';
	const nbLignes = isServer ? totalRows : paginationState.totalRows;

	const processedColumnDefs = useMemo(() => processColumnDefs(columnDefs), [columnDefs]);
	const localeText = useMemo(() => getLocaleText(locale), [locale]);

	const handleGridReady = useCallback((params: any) => {
		setGridApi(params.api);
		gridApiContextMenuRef.current = params.api;
		if (onGridReady) onGridReady(params);
	}, [onGridReady]);

	const onPaginationChanged = useCallback((event: any) => {
		if (event.api) {
			const newPage = event.api.paginationGetCurrentPage();
			const newTotalPages = event.api.paginationGetTotalPages();
			const newPageSize = event.api.paginationGetPageSize();
			const newTotalRows = event.api.paginationGetRowCount();

			setPaginationState(prev => {
				// Éviter les mises à jour inutiles qui causent des boucles de rendu
				if (
					prev.currentPage === newPage &&
					prev.totalPages === newTotalPages &&
					prev.pageSize === newPageSize &&
					prev.totalRows === newTotalRows
				) {
					return prev;
				}
				return {
					currentPage: newPage,
					totalPages: newTotalPages,
					pageSize: newPageSize,
					totalRows: newTotalRows,
				};
			});
		}
	}, []);

	const onPageChange = useCallback((page: number) => {
		gridApi?.paginationGoToPage(page);
	}, [gridApi]);

	const onPageSizeChange = useCallback((size: number) => {
		gridApi?.setGridOption('paginationPageSize', size);
	}, [gridApi]);

	// Gestion de la hauteur minimale pour la zone vide
	useEffect(() => {
		if (!containerRef.current) return;

		const floatingBottom = containerRef.current.querySelector('.ag-floating-bottom');
		if (floatingBottom instanceof HTMLElement) {
			const hasData = nbLignes > 0;
			floatingBottom.style.minHeight = hasData ? '0' : `${emptyRowsHeight}`;
		}
	}, [emptyRowsHeight, gridApi, rowData, datasource, nbLignes]);

	const isAutoHeight = autoHeight !== null && autoHeight !== false;

	return (
		<div className={wrapperClass} style={{ width: '100%', height: isAutoHeight ? undefined : '100%' }} ref={containerRef}>
			<div className="datagrid__container" style={{ height: isAutoHeight ? undefined : '100%' }}>
				<AgGridReact
					ref={ref}
					theme="legacy"
					rowData={rowModelType === 'infinite' ? undefined : (rowData || [])}
					columnDefs={processedColumnDefs}
					domLayout={isAutoHeight ? 'autoHeight' : undefined}
					pagination={pagination && !isServer}
					paginationPageSize={paginationState.pageSize}
					paginationPageSizeSelector={false}
					suppressPaginationPanel={true}
					onPaginationChanged={onPaginationChanged}
					rowModelType={rowModelType}
					datasource={datasource}
					cacheBlockSize={cacheBlockSize}
					maxBlocksInCache={maxBlocksInCache}
					onGridReady={handleGridReady}
					onSortChanged={onSortChanged}
					onSelectionChanged={onSelectionChanged}
					onRowClicked={onRowClicked}
					onRowDoubleClicked={onRowDoubleClicked}
					onCellContextMenu={onCellContextMenu}
					getRowClass={getRowClass}
					getRowId={getRowId}
					postSortRows={postSortRows}
					localeText={localeText}
					rowClassRules={rowClassRules}
					headerHeight={headerHeight}
					groupHeaderHeight={groupHeaderHeight}
					floatingFiltersHeight={floatingFiltersHeight}
					icons={icons ? icons :
						{
							sortUnSort: '<i class="icon-list-filter"></i>'
						}
					}
					rowSelection={selectable ? {
						mode: 'multiRow',
						headerCheckbox: true,
						checkboxes: true,
						enableSelectionWithoutKeys: true,
						enableClickSelection: false,
						isRowSelectable: isRowSelectable
					} as any : undefined}
					selectionColumnDef={selectable ? {
						pinned: 'left',
						width: 40,
						minWidth: 40,
						maxWidth: 40,
						headerClass: 'table-cell--center',
						cellClass: 'table-cell--center',
						suppressHeaderMenuButton: true,
						suppressHeaderFilterButton: true,
						resizable: false,
						...selectionColumnDef
					} : undefined}
					suppressMovableColumns={true}
					suppressMenuHide={true}
					rowHeight={rowHeight}
					getRowHeight={getRowHeight}
					defaultColDef={{
						flex: 1,
						resizable: resizable,
						sortable: sortable,
						unSortIcon: sortable,
					}}
					groupDisplayType={groupDisplayType}
					groupDefaultExpanded={groupDefaultExpanded}
					autoGroupColumnDef={autoGroupColumnDef}
					groupRowRenderer={groupRowRenderer}
					groupRowRendererParams={groupRowRendererParams}
					suppressAggFuncInHeader={suppressAggFuncInHeader}
					isFullWidthRow={isFullWidthRow}
					fullWidthCellRenderer={fullWidthCellRenderer}
					fullWidthCellRendererParams={fullWidthCellRendererParams}
					enableCellTextSelection={copyable}
					ensureDomOrder={copyable}
				/>
			</div>
			{pagination && isServer && (
				<TablePagination
					currentPage={currentPage}
					totalPages={Math.ceil(totalRows / paginationPageSize)}
					pageSize={paginationPageSize}
					totalRows={totalRows}
					pageSizeOptions={pageSizeOptions}
					onPageChange={(page) => onServerPageChange?.(page)}
					onPageSizeChange={(size) => onServerPageSizeChange?.(size)}
					localeText={localeText}
				/>
			)}
			{pagination && !isServer && (
				<TablePagination
					currentPage={paginationState.currentPage}
					totalPages={paginationState.totalPages}
					pageSize={paginationState.pageSize}
					totalRows={paginationState.totalRows}
					pageSizeOptions={pageSizeOptions}
					onPageChange={onPageChange}
					onPageSizeChange={onPageSizeChange}
					localeText={localeText}
				/>
			)}
		</div>
	);
});

Table.displayName = 'Table';

// Exporter les types pour utilisation externe
export type { RowData, ColumnDef, TableOptions };

export { TableHeaderAction } from './TableHeaderAction';
export type { TableHeaderActionProps } from './TableHeaderAction';
