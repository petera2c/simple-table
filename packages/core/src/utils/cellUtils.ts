import { Accessor } from "../types/ColumnDef";
import { RowId } from "../types/RowId";

export { isHeaderExcludedFromLayout } from "./headerLayoutUtils";

export const getCellId = ({ accessor, rowId }: { accessor: Accessor; rowId: RowId }) => {
  return `${rowId}-${accessor}`;
};

