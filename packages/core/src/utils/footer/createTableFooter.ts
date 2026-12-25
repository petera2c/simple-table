import { createAngleLeftIcon, createAngleRightIcon } from "../../icons";
import OnNextPage from "../../types/OnNextPage";

export interface CreateTableFooterOptions {
  currentPage: number;
  hideFooter?: boolean;
  onPageChange: (page: number) => void;
  onNextPage?: OnNextPage;
  onUserPageChange?: (page: number) => void | Promise<void>;
  rowsPerPage: number;
  enablePagination?: boolean;
  totalPages: number;
  totalRows: number;
  /** Custom icon for previous page button (string = HTML, HTMLElement = node to clone/append). */
  prevIcon?: string | HTMLElement | SVGSVGElement;
  /** Custom icon for next page button. */
  nextIcon?: string | HTMLElement | SVGSVGElement;
}

/** Page controls beyond this count are hidden unless current, jump-after-ellipsis, or ±1 neighbor of current. */
const MAX_COMPACT_VISIBLE_PAGE_BUTTONS = 9;

const getVisiblePages = (currentPage: number, totalPages: number): number[] => {
  if (totalPages <= 15) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: number[] = [];
  const maxDisplayed = 15;

  let startPage: number;
  let endPage: number;

  if (currentPage <= Math.ceil(maxDisplayed / 2)) {
    startPage = 1;
    endPage = maxDisplayed - 1;
  } else if (currentPage >= totalPages - Math.floor(maxDisplayed / 2)) {
    startPage = Math.max(1, totalPages - maxDisplayed + 1);
    endPage = totalPages;
  } else {
    const pagesBeforeCurrent = Math.floor((maxDisplayed - 1) / 2);
    const pagesAfterCurrent = maxDisplayed - pagesBeforeCurrent - 1;
    startPage = currentPage - pagesBeforeCurrent;
    endPage = currentPage + pagesAfterCurrent;
  }

  if (startPage > 2) {
    pages.push(1);
    pages.push(-1);
  } else if (startPage === 2) {
    pages.push(1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  if (endPage < totalPages - 1) {
    pages.push(-2);
    pages.push(totalPages);
  } else if (endPage === totalPages - 1) {
    pages.push(totalPages);
  }

  return pages;
};

const setButtonIcon = (btn: HTMLButtonElement, icon: string | HTMLElement | SVGSVGElement): void => {
  if (typeof icon === "string") {
    btn.innerHTML = icon;
  } else {
    btn.innerHTML = "";
    btn.appendChild(icon.cloneNode(true));
  }
};

export const createTableFooter = (options: CreateTableFooterOptions) => {
  let {
    currentPage,
    hideFooter,
    onPageChange,
    onNextPage,
    onUserPageChange,
    rowsPerPage,
    enablePagination,
    totalPages,
    totalRows,
    prevIcon,
    nextIcon,
  } = options;

  let hasMoreData = true;

  if (hideFooter || !enablePagination) {
    const emptyDiv = document.createElement("div");
    return {
      element: emptyDiv,
      update: () => {},
      destroy: () => {},
    };
  }

  const container = document.createElement("div");
  container.className = "st-footer";

  const render = () => {
    const focused = container.contains(document.activeElement) ? document.activeElement : null;
    const focusedLabel = focused instanceof HTMLElement ? focused.getAttribute("aria-label") : null;
    container.innerHTML = "";

    const hasPrevPage = currentPage > 1;
    const hasNextPage = currentPage < totalPages;
    const isOnLastPage = currentPage === totalPages;
    const startRow = Math.min((currentPage - 1) * rowsPerPage + 1, totalRows);
    const endRow = Math.min(currentPage * rowsPerPage, totalRows);

    const isPrevDisabled = !hasPrevPage;
    const isNextDisabled = (!hasNextPage && !onNextPage) || (!hasMoreData && isOnLastPage);

    const infoDiv = document.createElement("div");
    infoDiv.className = "st-footer-info";

    const resultsText = document.createElement("span");
    resultsText.className = "st-footer-results-text";
    resultsText.textContent = `Showing ${startRow} to ${endRow} of ${totalRows.toLocaleString()} results`;
    infoDiv.appendChild(resultsText);

    container.appendChild(infoDiv);

    const paginationDiv = document.createElement("div");
    paginationDiv.className = "st-footer-pagination";
    paginationDiv.setAttribute("role", "navigation");
    paginationDiv.setAttribute("aria-label", "Pagination");

    const handlePrevPage = async () => {
      const prevPage = currentPage - 1;

      if (prevPage >= 1) {
        onPageChange(prevPage);
        if (onUserPageChange) {
          await onUserPageChange(prevPage);
        }
      }
    };

    const handleNextPage = async () => {
      const needsMoreData = currentPage === totalPages;
      const nextPage = currentPage + 1;

      if (onNextPage && needsMoreData) {
        const hasMore = await onNextPage(currentPage);
        if (!hasMore) {
          hasMoreData = false;
          render();
          return;
        }
      }

      if (nextPage <= totalPages || onNextPage) {
        onPageChange(nextPage);
        if (onUserPageChange) {
          await onUserPageChange(nextPage);
        }
      }
    };

    const handlePageChange = async (page: number) => {
      if (page >= 1 && page <= totalPages) {
        onPageChange(page);
        if (onUserPageChange) {
          await onUserPageChange(page);
        }
      }
    };

    const visiblePages = getVisiblePages(currentPage, totalPages);

    const pageButtonMetas: Array<{ button: HTMLButtonElement; page: number; afterEllipsis: boolean }> = [];

    visiblePages.forEach((page, index) => {
      if (page < 0) {
        const ellipsis = document.createElement("span");
        ellipsis.className = "st-page-ellipsis";
        ellipsis.textContent = "...";
        paginationDiv.appendChild(ellipsis);
      } else {
        const pageBtn = document.createElement("button");
        const afterEllipsis = index > 0 && visiblePages[index - 1]! < 0;
        pageBtn.className = ["st-page-btn", currentPage === page ? "active" : ""].filter(Boolean).join(" ");
        pageBtn.textContent = page.toString();
        pageBtn.setAttribute("aria-label", `Go to page ${page}`);
        if (currentPage === page) {
          pageBtn.setAttribute("aria-current", "page");
        }
        pageBtn.addEventListener("click", () => handlePageChange(page));
        paginationDiv.appendChild(pageBtn);
        pageButtonMetas.push({ button: pageBtn, page, afterEllipsis });
      }
    });

    pageButtonMetas.forEach((meta, i) => {
      const { button, page, afterEllipsis } = meta;
      const ordinal = i + 1;
      const isActive = currentPage === page;
      const prev = button.previousElementSibling;
      const next = button.nextElementSibling;
      const nextToActive =
        (prev !== null &&
          prev.classList.contains("st-page-btn") &&
          prev.classList.contains("active")) ||
        (next !== null &&
          next.classList.contains("st-page-btn") &&
          next.classList.contains("active"));
      const forceVisible = isActive || afterEllipsis || nextToActive;
      if (ordinal > MAX_COMPACT_VISIBLE_PAGE_BUTTONS && !forceVisible) {
        button.classList.add("st-page-btn--compact-hidden");
      }
    });

    const prevBtn = document.createElement("button");
    prevBtn.className = `st-next-prev-btn ${isPrevDisabled ? "disabled" : ""}`;
    prevBtn.disabled = isPrevDisabled;
    prevBtn.setAttribute("aria-label", "Go to previous page");
    if (prevIcon) setButtonIcon(prevBtn, prevIcon);
    else setButtonIcon(prevBtn, createAngleLeftIcon("st-next-prev-icon"));
    prevBtn.addEventListener("click", handlePrevPage);
    paginationDiv.appendChild(prevBtn);

    const nextBtn = document.createElement("button");
    nextBtn.className = `st-next-prev-btn ${isNextDisabled ? "disabled" : ""}`;
    nextBtn.disabled = isNextDisabled;
    nextBtn.setAttribute("aria-label", "Go to next page");
    if (nextIcon) setButtonIcon(nextBtn, nextIcon);
    else setButtonIcon(nextBtn, createAngleRightIcon("st-next-prev-icon"));
    nextBtn.addEventListener("click", handleNextPage);
    paginationDiv.appendChild(nextBtn);

    container.appendChild(paginationDiv);

    if (focusedLabel) {
      const restore = container.querySelector<HTMLButtonElement>(`[aria-label="${focusedLabel}"]`);
      if (restore && !restore.disabled) {
        restore.focus();
      } else {
        container.querySelector<HTMLButtonElement>(".st-page-btn.active")?.focus();
      }
    }
  };

  render();

  const update = (newOptions: Partial<CreateTableFooterOptions>) => {
    if (newOptions.currentPage !== undefined) currentPage = newOptions.currentPage;
    if (newOptions.hideFooter !== undefined) hideFooter = newOptions.hideFooter;
    if (newOptions.onPageChange !== undefined) onPageChange = newOptions.onPageChange;
    if (newOptions.onNextPage !== undefined) onNextPage = newOptions.onNextPage;
    if (newOptions.onUserPageChange !== undefined) onUserPageChange = newOptions.onUserPageChange;
    if (newOptions.rowsPerPage !== undefined) rowsPerPage = newOptions.rowsPerPage;
    if (newOptions.enablePagination !== undefined) enablePagination = newOptions.enablePagination;
    if (newOptions.totalPages !== undefined) totalPages = newOptions.totalPages;
    if (newOptions.totalRows !== undefined) totalRows = newOptions.totalRows;
    if (newOptions.prevIcon !== undefined) prevIcon = newOptions.prevIcon;
    if (newOptions.nextIcon !== undefined) nextIcon = newOptions.nextIcon;

    if (hideFooter || !enablePagination) {
      container.style.display = "none";
    } else {
      container.style.display = "flex";
      render();
    }
  };

  const destroy = () => {
    container.remove();
  };

  return { element: container, update, destroy };
};
