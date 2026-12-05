/*
Reference:
https://developer.mozilla.org/en-US/docs/Web/CSS/How_to/Layout_cookbook/Pagination
Pagination concept.

*/

export default function Pagination({
    currentPage,
    totalItems,
    itemsPerPage,
    setCurrentPage,
    setItemsPerPage
}) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalItems === 0) {
        return null;
    }

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems);

    return (
        <section className="pagination-section">
            <div className="pagination">

                <p className="pagination-info">
                    Showing {startIndex + 1}–{endIndex}
                    {" "}of {totalItems} websites
                </p>

                <div className="pagination-controls">
                    <button
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                    >
                        Previous
                    </button>

                    {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                    ).map((page) => (
                        <button
                            key={page}
                            className={currentPage === page ? "active" : ""}
                            aria-current={currentPage === page ? "page" : undefined}
                            onClick={() => setCurrentPage(page)}
                        >
                            {page}
                        </button>
                    ))}

                    <button
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    >
                        Next
                    </button>
                </div>

                <div className="pagination-size">
                    <label htmlFor="itemsPerPage">
                        Items per page:
                    </label>

                    <select
                        id="itemsPerPage"
                        value={itemsPerPage}
                        onChange={(event) => {
                            setItemsPerPage(Number(event.target.value));
                        }}
                    >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                    </select>
                </div>

            </div>
        </section>
    );
}
