/** @format */

import DataTable from 'react-data-table-component';
import './DataTable.scss';
import { memo, useEffect, useRef, useState } from 'react';

import sortIocn from '../../assets/svg/sort-icon.svg';
import { TableLoader } from '../../common/helpers/Loader';

const DefaultSortIcon = <img src={ sortIocn } className="ml-1" width="10px" alt="SHORT_ICON" />;
const DefaultProgressComponent = <TableLoader />;
// same as the library's own default message
const DefaultNoDataComponent = <div style={ { padding: '24px' } }>There are no records to display</div>;

// The library's table wrapper is display: table, so it grows to the width of all the columns and the
// "no records" message is centred across that full width - with many columns it sits in the middle of
// the horizontal scroll, out of view. While the columns overflow, the message is left aligned and stays
// at the left edge on scroll; otherwise it is centred as before.
const NoDataMessage = ({ children }) => {
  const ref = useRef(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const scroller = ref.current?.closest('.dataTableScroll');
    if (!scroller || typeof ResizeObserver === 'undefined') return undefined;
    // 1px slack: sub-pixel column widths can round scrollWidth one pixel past clientWidth
    const observer = new ResizeObserver(() => setOverflowing(scroller.scrollWidth - scroller.clientWidth > 1));
    observer.observe(scroller); // window / container resize
    const table = scroller.querySelector('.rdt_Table');
    if (table) observer.observe(table); // columns added, removed or resized
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ ref } className={ overflowing ? 'dataTableNoDataLeft' : 'dataTableNoData' }>
      { children }
    </div>
  );
};

const DataTableComponent = ({
  title,
  columns,
  data,
  pagination,
  progressPending,
  onChangePage,
  onChangeRowsPerPage,
  paginationComponent,
  paginationRowsPerPageOptions,
  paginationPerPage,
  sortIcon,
  progressComponent,
  striped,
  currentPage,
  rowsPerPage,
  onSort,
  defaultSort,
  defaultSortId,
  defaultSortFieldId,
  paginationServer,
  className,
  noDataComponent,
  ...rest
}) => {
  return (
    <DataTable
      // lands on the library's horizontal scroll wrapper, which NoDataMessage measures
      className={ className ? `dataTableScroll ${className}` : 'dataTableScroll' }
      noDataComponent={
        <NoDataMessage>{ noDataComponent === undefined ? DefaultNoDataComponent : noDataComponent }</NoDataMessage>
      }
      title={ title }
      columns={ columns }
      data={ data }
      pagination={ pagination === false ? false : true }
      highlightOnHover
      progressPending={ progressPending }
      onChangePage={ onChangePage }
      onChangeRowsPerPage={ onChangeRowsPerPage }
      striped={ striped === false ? false : true }
      paginationComponent={ paginationComponent }
      paginationRowsPerPageOptions={ paginationRowsPerPageOptions }
      paginationPerPage={ paginationPerPage }
      paginationServer={paginationServer}
      // rowsPerPage = {rowsPerPage}
      customStyles={ customStyles }
      sortIcon={ sortIcon || DefaultSortIcon }
      progressComponent={ progressComponent || DefaultProgressComponent }
      currentPage={currentPage}
      onSort={onSort}
      defaultSortAsc={defaultSort}
      defaultSortId={defaultSortId}
      { ...rest }
      defaultSortFieldId={defaultSortFieldId}
    />
  );
};

const customStyles = {
  rows: {
    style: {
      // backgroundColor: '#f8f3f5',
      'borderBottomWidth': '0 !important',
      '&:nth-child(even)': {
        backgroundColor: '#fff',
      },
      '&:nth-child(odd)': {
        backgroundColor: '#f8f3f5',
      },
    },
  },
  headCells: {
    style: {
      'fontWeight': '700 !important',
      'fontSize': '.875rem',
      'color': '#252525',
      'justifyContent': 'center',
      '&:first-child': {
        minWidth: '65px',
        maxWidth: '65px',
      },
    },
  },
  cells: {
    style: {
      'fontSize': '.875rem',
      'color': '#252525',
      '&:first-child': {
        minWidth: '65px',
        maxWidth: '65px',
      },
    },
  },
};

export default memo(DataTableComponent);
