import React, {
  useCallback,
  useState,
  useEffect,
  ChangeEvent,
  Dispatch,
  SetStateAction,
} from "react"
import {
  AiOutlineDelete,
  AiOutlineSearch,
  AiOutlineClose,
} from "react-icons/ai"
import { BsArrowDown, BsArrowUp } from "react-icons/bs"
import "./Table.module.scss"

type Order = "asc" | "desc"

type TableRow = Record<string, string | number | boolean | null | undefined>

type HeadCell = {
  id: string
  label: string
  numeric?: boolean
}

type SearchState = {
  searchText: string
  searchIds: Set<string>
}

function descendingComparator(a: TableRow, b: TableRow, orderBy: string) {
  const left = b[orderBy]
  const right = a[orderBy]
  if (left == null && right == null) return 0
  if (left === undefined || left === null) return -1
  if (right === undefined || right === null) return 1
  if (left < right) return -1
  if (left > right) return 1
  return 0
}

function getComparator(order: Order, orderBy: string) {
  return order === "desc"
    ? (a: TableRow, b: TableRow) => descendingComparator(a, b, orderBy)
    : (a: TableRow, b: TableRow) => -descendingComparator(a, b, orderBy)
}

function stableSort(
  array: TableRow[],
  comparator: (a: TableRow, b: TableRow) => number
) {
  const stabilizedThis = array.map(
    (el, index) => [el, index] as [TableRow, number]
  )
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0])
    if (order !== 0) return order
    return a[1] - b[1]
  })
  return stabilizedThis.map((el) => el[0])
}

type EnhancedTableHeadProps = {
  numSelected: number
  order: Order
  orderBy: string
  onSelectAllClick: (event: ChangeEvent<HTMLInputElement>) => void
  onRequestSort: (property: string) => void
  rowCount: number
  headCells: HeadCell[]
}

function EnhancedTableHead(props: EnhancedTableHeadProps) {
  const {
    numSelected,
    order,
    orderBy,
    onSelectAllClick,
    onRequestSort,
    rowCount,
    headCells,
  } = props

  const createSortHandler = (property: string) => () => {
    onRequestSort(property)
  }

  return (
    <thead className="table-head">
      <tr>
        <th className="table-checkbox">
          <input
            type="checkbox"
            className="form-check-input"
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            aria-label="select all entries"
          />
        </th>
        {headCells.map((headCell) => (
          <th
            key={headCell.id}
            className={headCell.numeric ? "text-end" : "text-start"}
            scope="col"
            aria-sort={
              orderBy !== headCell.id
                ? undefined
                : order === "desc"
                ? "descending"
                : "ascending"
            }
          >
            <button
              type="button"
              className="btn d-flex align-items-center"
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
              {orderBy === headCell.id && (
                <span className="ms-2">
                  {order === "desc" ? <BsArrowDown /> : <BsArrowUp />}
                </span>
              )}
            </button>
          </th>
        ))}
      </tr>
    </thead>
  )
}

type EnhancedTableToolbarProps = {
  numSelected: number
  title: string
  setSelected: Dispatch<SetStateAction<(string | number)[]>>
  deleteHandler: (selected: (string | number)[]) => void
  selected: (string | number)[]
  searchState: SearchState
  setSearchState: Dispatch<SetStateAction<SearchState>>
  performSearch: () => void
  headCells: HeadCell[]
}

const EnhancedTableToolbar = ({
  numSelected,
  title,
  setSelected,
  deleteHandler,
  selected,
  searchState,
  setSearchState,
  performSearch,
  headCells,
}: EnhancedTableToolbarProps) => {
  const searchText = searchState?.searchText || ""
  const selectedIds = searchState?.searchIds || new Set<string>()

  return (
    <div className={`table-toolbar ${numSelected > 0 ? "highlight" : ""}`}>
      {numSelected > 0 ? (
        <div className="d-flex justify-content-between align-items-center w-100">
          <h6 className="mb-0">{numSelected} selected</h6>
          <button
            className="btn btn-outline-danger"
            onClick={() => {
              deleteHandler(selected)
              setSelected([])
            }}
            title="Delete"
          >
            <AiOutlineDelete />
          </button>
        </div>
      ) : (
        <>
          <div className="search-field">
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                aria-label="Search table"
                placeholder="Search In Table"
                value={searchText}
                onChange={(e) => {
                  setSearchState({
                    searchText: e.target.value || "",
                    searchIds: selectedIds,
                  })
                }}
                autoComplete="off"
              />
              <button
                className="btn btn-outline-secondary"
                onClick={() => performSearch()}
                disabled={!searchText}
                title="Filter table"
              >
                {searchText ? <AiOutlineSearch /> : <AiOutlineClose />}
              </button>
            </div>
          </div>
          {searchText && (
            <div className="search-columns">
              {headCells.map((cell) => {
                const { id, label } = cell
                return (
                  <div key={id} className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`checkbox-${id}`}
                      checked={selectedIds.has(id)}
                      onChange={(e) => {
                        const searchIds = new Set(selectedIds)
                        if (e.target.checked) searchIds.add(id)
                        else if (searchIds.size > 1) searchIds.delete(id)
                        setSearchState({ searchText, searchIds })
                      }}
                    />
                    <label
                      className="form-check-label"
                      htmlFor={`checkbox-${id}`}
                    >
                      {label}
                    </label>
                  </div>
                )
              })}
            </div>
          )}
          <h5 className="table-title">{title}</h5>
        </>
      )}
    </div>
  )
}

type EnhancedTableProps = {
  allRows: TableRow[]
  rows: TableRow[]
  headCells: HeadCell[]
  deleteHandler: (selected: (string | number)[]) => void
  title: string
  setFilteredRows: (rows: TableRow[]) => void
}

export default function EnhancedTable({
  allRows,
  rows,
  headCells,
  deleteHandler,
  title,
  setFilteredRows,
}: EnhancedTableProps) {
  const primaryCellKey =
    (headCells &&
      Array.isArray(headCells) &&
      headCells.length > 0 &&
      headCells[0].id) ||
    ""
  const [order, setOrder] = useState<Order>("asc")
  const [orderBy, setOrderBy] = useState(primaryCellKey)
  const [selected, setSelected] = useState<(string | number)[]>([])
  const [page, setPage] = useState(0)
  const [dense, setDense] = useState(false)
  const [rowsPerPage, setRowsPerPage] = useState(5)
  const [searchState, setSearchState] = useState<SearchState>({
    searchText: "",
    searchIds: new Set([primaryCellKey]),
  })

  const handlePerformSearch = useCallback(() => {
    const { searchText, searchIds } = searchState
    const query = searchText.toLowerCase()
    const columns = Array.from(searchIds)
    const temp = allRows.filter((row) =>
      columns.some((id) =>
        String(row[id] ?? "")
          .toLowerCase()
          .includes(query)
      )
    )
    setFilteredRows(temp)
    setPage(0)
  }, [searchState, setFilteredRows, allRows])

  useEffect(() => {
    handlePerformSearch()
  }, [handlePerformSearch])

  const handleRequestSort = (property: string) => {
    const isAsc = orderBy === property && order === "asc"
    setOrder(isAsc ? "desc" : "asc")
    setOrderBy(property)
  }

  const handleSelectAllClick = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = rows
        .map((n) => n[primaryCellKey])
        .filter(
          (value): value is string | number =>
            typeof value === "string" || typeof value === "number"
        )
      setSelected(newSelected)
      return
    }
    setSelected([])
  }

  const handleClick = (name: string | number) => {
    const selectedIndex = selected.indexOf(name)
    let newSelected: (string | number)[] = []

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, name)
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1))
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1))
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      )
    }
    setSelected(newSelected)
  }

  const isSelected = (name: string | number) => selected.indexOf(name) !== -1

  const emptyRows = rows.length === 0

  const displayedRows = stableSort(rows, getComparator(order, orderBy)).slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  )

  return (
    <div className="enhanced-table-root">
      <div className="card">
        <EnhancedTableToolbar
          title={title}
          numSelected={selected.length}
          selected={selected}
          searchState={searchState}
          headCells={headCells}
          performSearch={() => handlePerformSearch()}
          deleteHandler={deleteHandler}
          setSelected={setSelected}
          setSearchState={setSearchState}
        />
        <div className="table-responsive">
          <table
            className={
              dense ? "table table-hover table-sm" : "table table-hover"
            }
          >
            <EnhancedTableHead
              numSelected={selected.length}
              order={order}
              orderBy={orderBy}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={handleRequestSort}
              rowCount={rows.length}
              headCells={headCells}
            />
            <tbody>
              {displayedRows.map((row, index) => {
                const rowKey = row[primaryCellKey]
                const selectionKey =
                  typeof rowKey === "string" || typeof rowKey === "number"
                    ? rowKey
                    : index
                const isItemSelected = isSelected(selectionKey)
                const labelId = `enhanced-table-checkbox-${index}`

                return (
                  <tr
                    key={String(selectionKey)}
                    onClick={() => handleClick(selectionKey)}
                    className={isItemSelected ? "table-active" : ""}
                    style={{ cursor: "pointer" }}
                  >
                    <td className="table-checkbox">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={isItemSelected}
                        onChange={() => {}}
                        aria-labelledby={labelId}
                      />
                    </td>
                    {headCells.map((cell, idx) => (
                      <td
                        key={cell.id}
                        className={idx === 0 ? "fw-bold" : ""}
                        id={idx === 0 ? labelId : undefined}
                      >
                        {row[cell.id] as React.ReactNode}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
          {emptyRows && (
            <div className="table-note">
              {searchState.searchText
                ? `No search results found :( `
                : `No data found. Please add some entries using + button`}
            </div>
          )}
        </div>
        <div className="table-pagination">
          <div className="d-flex justify-content-between align-items-center">
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="densePadding"
                checked={dense}
                onChange={(e) => setDense(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="densePadding">
                Dense padding
              </label>
            </div>
            <div className="d-flex align-items-center gap-3">
              <div>
                <label htmlFor="rowsPerPage" className="me-2">
                  Rows per page:
                </label>
                <select
                  id="rowsPerPage"
                  className="form-select form-select-sm d-inline-block w-auto"
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10))
                    setPage(0)
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                </select>
              </div>
              <div>
                {emptyRows ? 0 : page * rowsPerPage + 1}-
                {Math.min((page + 1) * rowsPerPage, rows.length)} of{" "}
                {rows.length}
              </div>
              <div className="btn-group">
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                >
                  Previous
                </button>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() =>
                    setPage(
                      Math.min(
                        Math.ceil(rows.length / rowsPerPage) - 1,
                        page + 1
                      )
                    )
                  }
                  disabled={page >= Math.ceil(rows.length / rowsPerPage) - 1}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
