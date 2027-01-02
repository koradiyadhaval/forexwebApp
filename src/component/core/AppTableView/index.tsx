import React, { useState, useMemo, } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Paper,
  Checkbox,
  IconButton,
  Box,
  Typography,
  Chip,
  Toolbar,
  Tooltip,
  LinearProgress,
  SvgIcon,
  type SxProps,
  type Theme,
type  TableProps,
//   TableCellProps,
  // Select,
  // MenuItem,
  // FormControl,
  // InputLabel,
  // Grid,
  // Button,
  // TextField,
  // Collapse,
} from '@mui/material';

// ==================== Types/Interfaces ====================

export interface Column {
  field: string;
  header: string;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  type?: 'text' | 'chip' | 'status' | 'currency' | 'date' | 'custom';
  render?: (row: any) => React.ReactNode;
  sortable?: boolean;
  sortValue?: (row: any) => string | number | boolean | null | undefined;
  ellipsis?: boolean;
}

export interface Action {
  icon: React.ReactNode;
  label?: string;
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  onClick: (row: any) => void;
}

export interface Filter {
  field: string;
  label: string;
  options: Array<{
    value: string;
    label: string;
  }>;
}

// ==================== Main Custom Table Props ====================

export interface CustomTableProps extends Omit<TableProps, 'ref'> {
  /** Array of column definitions */
  columns: Column[];
  /** Array of data rows */
  data: any[];
  /** Table title */
  title?: string;
  /** Show pagination controls */
  showPagination?: boolean;
  /** Show selection checkboxes */
  showSelect?: boolean;
  /** Show actions column */
  showActions?: boolean;
  /** Array of action buttons */
  actions?: Action[];
  /** Callback when row is clicked */
  onRowClick?: (row: any) => void;
  /** Loading state */
  loading?: boolean;
  /** Message when no data */
  emptyMessage?: string;
  /** Rows per page options */
  rowsPerPageOptions?: number[];
  /** Default rows per page */
  defaultRowsPerPage?: number;
  /** Enable sorting */
  sortable?: boolean;
  /** Custom styles */
  sx?: SxProps<Theme>;
  /** Controlled 0-based page index for server pagination */
  page?: number;
  /** Total records count for server pagination */
  totalCount?: number;
  /** Controlled rows per page */
  rowsPerPage?: number;
  /** Callback on page change */
  onPageChange?: (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => void;
  /** Callback on rows per page change */
  onRowsPerPageChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Optional per-row sx styles — receives the row data object */
  rowSx?: (row: any) => SxProps<Theme>;
  /** Show default table toolbar */
  showToolbar?: boolean;
  /** Alignment for the actions column */
  actionsAlign?: 'left' | 'center' | 'right';
  /** Custom sx styles for the TableContainer (e.g. maxHeight for sticky headers) */
  tableContainerSx?: SxProps<Theme>;
  /** Custom empty-state node when there are no rows */
  emptyContent?: React.ReactNode;
}

// ==================== Custom Table Component ====================

export const AppTableView: React.FC<CustomTableProps> = ({
  columns = [],
  data = [],
  title,
  showPagination = true,
  showSelect = false,
  showActions = false,
  actions = [],
  onRowClick,
  loading = false,
  emptyMessage,
  rowsPerPageOptions = [5, 10, 25, 50],
  defaultRowsPerPage = 10,
  sortable = true,
  sx,
  page: controlledPage,
  totalCount,
  rowsPerPage: controlledRowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowSx,
  showToolbar = true,
  actionsAlign = 'left',
  tableContainerSx,
  emptyContent,
  ...props
}) => {
  const { t } = useTranslation();
  const isServerPagination = totalCount !== undefined;
  // State
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<string>('');
  const [selected, setSelected] = useState<number[]>([]);

  const activePage = isServerPagination && controlledPage !== undefined ? controlledPage : page;
  const activeRowsPerPage = isServerPagination && controlledRowsPerPage !== undefined ? controlledRowsPerPage : rowsPerPage;

  // Handle sorting
  const handleSort = (property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Handle pagination
  const handleChangePage = (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    if (onPageChange) {
      onPageChange(event, newPage);
    } else {
      setPage(newPage);
    }
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onRowsPerPageChange) {
      onRowsPerPageChange(event);
    } else {
      setRowsPerPage(parseInt(event.target.value, 10));
      setPage(0);
    }
  };

  // Handle selection
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = data.map((_, index) => index);
      setSelected(newSelected);
    } else {
      setSelected([]);
    }
  };

  const handleSelect = (index: number) => {
    const selectedIndex = selected.indexOf(index);
    let newSelected: number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, index);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortable || !orderBy) return data;
    const activeColumn = columns.find((col) => col.field === orderBy);

    return [...data].sort((a, b) => {
      const aRaw = activeColumn?.sortValue
        ? activeColumn.sortValue(a)
        : a[orderBy];
      const bRaw = activeColumn?.sortValue
        ? activeColumn.sortValue(b)
        : b[orderBy];

      const aEmpty = aRaw === null || aRaw === undefined || aRaw === '';
      const bEmpty = bRaw === null || bRaw === undefined || bRaw === '';
      if (aEmpty && bEmpty) return 0;
      if (aEmpty) return 1;
      if (bEmpty) return -1;

      let comparison: number;
      if (typeof aRaw === 'number' && typeof bRaw === 'number') {
        comparison = aRaw - bRaw;
      } else if (typeof aRaw === 'boolean' && typeof bRaw === 'boolean') {
        comparison = Number(aRaw) - Number(bRaw);
      } else {
        comparison = String(aRaw).localeCompare(String(bRaw), undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }

      return order === 'asc' ? comparison : -comparison;
    });
  }, [columns, data, order, orderBy, sortable]);

  // Paginate data
  const paginatedData = useMemo(() => {
    if (!showPagination) return sortedData;
    if (isServerPagination) return sortedData;
    return sortedData.slice(activePage * activeRowsPerPage, activePage * activeRowsPerPage + activeRowsPerPage);
  }, [sortedData, activePage, activeRowsPerPage, showPagination, isServerPagination]);

  // Render cell content based on type
  const renderCellContent = (row: any, column: Column) => {
    const value = row[column.field];

    if (column.render) {
      return column.render(row);
    }

    switch (column.type) {
      case 'chip':
        const colorMap: Record<string, any> = {
          active: 'success',
          inactive: 'error',
          pending: 'warning',
          completed: 'info',
        };
        return <Chip label={value} color={colorMap[value] || 'default'} size="small" />;

      case 'status':
        const statusColors: Record<string, string> = {
          active: '#4caf50',
          inactive: '#f44336',
          pending: '#ff9800',
          completed: '#2196f3',
        };
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: statusColors[value] || '#999',
              }}
            />
            <Typography variant="body2">{value}</Typography>
          </Box>
        );

      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(value);

      case 'date':
        return new Date(value).toLocaleDateString();

      default:
        return value;
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        ...sx,
      }}
    >
      {/* Toolbar */}
      {showToolbar && (
        <Toolbar
          sx={{
            pl: { sm: 2 },
            pr: { xs: 1, sm: 1 },
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
          }}
        >
          {title && (
            <Typography variant="h6" component="div" sx={{ flex: '1 1 100%' }}>
              {title}
            </Typography>
          )}

          {selected.length > 0 && (
            <Typography color="inherit" variant="subtitle1" sx={{ flex: '1 1 100%' }}>
              {t('table_selected_count', { count: selected.length })}
            </Typography>
          )}

          <Box>
            <Tooltip title={t('table_filter_list')}>
              <IconButton>
                <SvgIcon>
                  <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" />
                </SvgIcon>
              </IconButton>
            </Tooltip>
            <Tooltip title={t('table_more_actions')}>
              <IconButton>
                <SvgIcon>
                  <path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
                </SvgIcon>
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      )}

      {/* Loading indicator */}
      {loading && <LinearProgress sx={{ flexShrink: 0 }} />}

      {/* Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: '8px',
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'auto',
          flex: 1,
          minHeight: 0,
          ...tableContainerSx,
        }}
      >
        <Table stickyHeader {...props}>
          <TableHead>
            <TableRow>
              {showSelect && (
                <TableCell
                  padding="checkbox"
                  sx={{ backgroundColor: '#f5f8f7' }}
                >
                  <Checkbox
                    indeterminate={selected.length > 0 && selected.length < data.length}
                    checked={data.length > 0 && selected.length === data.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
              )}

              {columns.map((col) => (
                <TableCell
                  key={col.field}
                  align={col.align}
                  sortDirection={orderBy === col.field ? order : false}
                  sx={{
                    fontWeight: 'bold',
                    backgroundColor: '#f5f8f7',
                    whiteSpace: 'nowrap',
                    ...(col.width && { width: col.width }),
                    ...(col.align && { textAlign: col.align }),
                  }}
                >
                  {sortable && col.sortable !== false ? (
                    <TableSortLabel
                      active={orderBy === col.field}
                      direction={orderBy === col.field ? order : 'asc'}
                      onClick={() => handleSort(col.field)}
                    >
                      {col.header}
                    </TableSortLabel>
                  ) : (
                    col.header
                  )}
                </TableCell>
              ))}

              {showActions && (
                <TableCell
                  align={actionsAlign}
                  sx={{
                    fontWeight: 'bold',
                    backgroundColor: '#f5f8f7',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t('table_actions')}
                </TableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (showSelect ? 1 : 0) + (showActions ? 1 : 0)}
                  align="center"
                  sx={{ py: emptyContent ? 0 : 4, borderBottom: emptyContent ? 'none' : undefined }}
                >
                  {emptyContent ?? (
                    <Typography color="textSecondary">
                      {emptyMessage ?? t('table_no_data')}
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, index) => {
                const rowIndex = activePage * activeRowsPerPage + index;
                const isSelected = selected.indexOf(rowIndex) !== -1;

                return (
                  <TableRow
                    key={row?.id ?? rowIndex}
                    hover
                    selected={isSelected}
                    onClick={() => onRowClick && onRowClick(row)}
                    sx={{
                      cursor: onRowClick ? 'pointer' : 'default',
                      '&:hover': {
                        backgroundColor: 'action.hover',
                      },
                      ...(rowSx ? rowSx(row) : {}),
                    }}
                  >
                    {showSelect && (
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={isSelected}
                          onChange={() => handleSelect(rowIndex)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </TableCell>
                    )}

                    {columns.map((col) => (
                      <TableCell
                        key={col.field}
                        align={col.align}
                        sx={{
                          ...(col.align && { textAlign: col.align }),
                          ...(col.ellipsis && {
                            maxWidth: 200,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }),
                        }}
                      >
                        {renderCellContent(row, col)}
                      </TableCell>
                    ))}

                    {showActions && (
                      <TableCell align={actionsAlign}>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            gap: 1,
                            justifyContent:
                              actionsAlign === 'right'
                                ? 'flex-end'
                                : actionsAlign === 'center'
                                  ? 'center'
                                  : 'flex-start',
                          }}
                        >
                          {actions.map((action, idx) => (
                            <Tooltip key={idx} title={action.label || ''}>
                              <IconButton
                                size="small"
                                aria-label={action.label || undefined}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  action.onClick(row);
                                }}
                                color={action.color || 'primary'}
                              >
                                {action.icon}
                              </IconButton>
                            </Tooltip>
                          ))}
                        </Box>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {showPagination && ((isServerPagination ? (totalCount ?? 0) : data.length) > 0) && (
        <TablePagination
          rowsPerPageOptions={rowsPerPageOptions}
          component="div"
          count={isServerPagination ? (totalCount ?? 0) : data.length}
          rowsPerPage={activeRowsPerPage}
          page={activePage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      )}
    </Box>
  );
};

// export default CustomTable;
