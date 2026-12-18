import type { Article, ArticleBlock } from "./articles";

const h2 = (text: string): ArticleBlock => ({
  type: "heading",
  level: 2,
  text,
});
const h3 = (text: string): ArticleBlock => ({
  type: "heading",
  level: 3,
  text,
});
const p = (text: string): ArticleBlock => ({
  type: "paragraph",
  content: [text],
});
const matrix = (label: string, code: string): ArticleBlock => ({
  type: "code",
  language: "text",
  label,
  code,
});

export const sparseMatrixArticle: Article = {
  id: "article-sparse-matrix",
  slug: "what-is-a-sparse-matrix",
  title: "What Is a Sparse Matrix? Definition, Examples and Applications",
  omitTitleSuffix: true,
  seoTitle: "What Is a Sparse Matrix? Definition, Examples and Uses",
  excerpt:
    "Learn what a sparse matrix is, how it differs from a dense matrix, its representation, advantages, and real-world uses with practical examples.",
  category: "developer",
  cover: "tools",
  featuredImage: "/blog/sparse-matrix.webp",
  featuredImageAlt:
    "A 3 × 4 sparse matrix with three nonzero entries beside a dense matrix with all twelve entries nonzero",
  author: "SpiffyTool Editorial",
  publishedAt: "2026-12-18",
  readingMinutes: 5,
  featured: false,
  relatedToolIds: ["matrix-density-calculator"],
  status: "published",
  tags: [
    "Sparse matrix",
    "Linear algebra",
    "Data structures",
    "Machine learning",
  ],
  content: [
    p(
      "A sparse matrix is a rectangular array in which most entries are zero. If a road map has thousands of intersections but only a few roads leave each one, a program can save memory by recording just the connected pairs.",
    ),
    h2("What Is a Sparse Matrix?"),
    p(
      "Every position still has a value, even when the program leaves it out of storage. In the road map, each row represents a starting point and each column a destination. A zero means there’s no direct road in that direction. If a row contains only zeros, no roads lead out of that intersection, though one-way roads may still lead in.",
    ),
    p(
      "There is no universal cutoff for sparsity. Whether a compressed format pays off depends on the dimensions, the cost of recording positions and how the program accesses the entries.",
    ),
    h2("Sparse Matrix Examples"),
    matrix(
      "A · 3 rows × 4 columns",
      "[ 0  0  5  0 ]\n[ 0  0  0  0 ]\n[ 8  0  0  2 ]",
    ),
    p(
      "Matrix A has 12 entries. The first row contains one nonzero value, the second contains none and the last contains two. That gives us three nonzero entries (5, 8 and 2) and nine zeros.",
    ),
    matrix(
      "B · 4 rows × 4 columns",
      "[ 3  0  0  0 ]\n[ 0 -1  0  0 ]\n[ 0  0  6  0 ]\n[ 0  0  0  4 ]",
    ),
    p(
      "Matrix B has four nonzero entries and 12 zeros. The negative value counts just as much as a positive one. A and B have the same fraction of zeros, but B’s diagonal pattern lets us locate each value from its row number alone.",
    ),
    h2("Sparse Matrix vs Dense Matrix"),
    p(
      "A dense matrix has relatively few zeros. You can store either example above in a dense array, so it helps to distinguish the pattern of values from the storage format.",
    ),
    {
      type: "table",
      headers: ["Consideration", "Sparse storage", "Dense storage"],
      rows: [
        [
          "What gets stored",
          "Selected values and their positions",
          "Every value in a fixed order",
        ],
        [
          "Memory",
          "Depends on stored entries and indexing overhead",
          "Grows with rows × columns",
        ],
        [
          "Computation",
          "Can skip zeros, but must read indices",
          "Regular access helps processors work on adjacent values together",
        ],
        [
          "Good fit",
          "A network with few connections per node",
          "A small table or a full grid of sensor readings",
        ],
      ],
    },
    h2("How to Measure Matrix Sparsity"),
    {
      type: "list",
      items: [
        ["Total elements = rows × columns"],
        ["Density = nonzero elements ÷ total elements"],
        ["Sparsity = zero elements ÷ total elements"],
      ],
    },
    p(
      "For A, 3 × 4 = 12. Density is 3 ÷ 12 = 0.25 and sparsity is 9 ÷ 12 = 0.75. Multiply each fraction by 100 to get 25% density and 75% sparsity. The fractions add to 1 because each entry belongs to exactly one group.",
    ),
    {
      type: "paragraph",
      content: [
        "Use the ",
        {
          type: "tool-link",
          toolId: "matrix-density-calculator",
          text: "Matrix Density Calculator",
        },
        " to check the counts and percentages for your own matrix.",
      ],
    },
    h2("Sparse Matrix Representation"),
    p(
      "For A, storing nine zeros may be cheap. For a million rows with just a few values per row, those zeros can dominate memory. The following three formats all describe A. Each keeps its 3 × 4 shape separately and uses zero-based indices, so the first position is (0, 0).",
    ),
    h3("Coordinate Format (COO)"),
    p(
      "Record each entry as a (row, column, value) triple. A becomes (0, 2, 5), (2, 0, 8) and (2, 3, 2). This format is convenient when building a matrix one observation at a time.",
    ),
    h3("Compressed Sparse Row (CSR)"),
    matrix(
      "A grouped by row",
      "Values       [5, 8, 2]\nColumns      [2, 0, 3]\nRow pointers [0, 1, 1, 3]",
    ),
    p(
      "In a compressed sparse row matrix, each pair of consecutive pointers gives the start and exclusive end of a row in the values array. Row 1 starts and ends at offset 1, so it is empty. Row 2 uses offsets 1 and 2, placing 8 in column 0 and 2 in column 3.",
    ),
    h3("Compressed Sparse Column (CSC)"),
    matrix(
      "A grouped by column",
      "Values    [8, 5, 2]\nRows      [2, 0, 2]\nCol ptrs  [0, 1, 1, 2, 3]",
    ),
    p(
      "Read A from left to right, one column at a time. The 8 now comes first because it belongs to column 0. The repeated 1 marks empty column 1. CSC makes it easy to retrieve one column without scanning every row.",
    ),
    h2("Common Types and Patterns of Sparse Matrices"),
    {
      type: "list",
      items: [
        [
          "Diagonal matrices allow nonzeros only on the main diagonal, as in B.",
        ],
        [
          "Tridiagonal matrices also allow entries immediately above and below that diagonal. A row can have at most three nonzeros.",
        ],
        [
          "Banded matrices confine nonzeros to a strip around the main diagonal. A wider strip allows connections to more distant neighbors.",
        ],
        [
          "Block-sparse matrices group nonzeros into small rectangular regions. Entire blocks of zeros can be omitted.",
        ],
      ],
    },
    p(
      "Size matters. A 2 × 2 tridiagonal matrix can be completely full. In a 1,000 × 1,000 tridiagonal matrix, at most 2,998 of the million positions can be nonzero.",
    ),
    h2("Advantages and Disadvantages of Sparse Matrices"),
    p(
      "Consider 64-bit values and 32-bit indices. A dense copy of A takes 12 × 8 = 96 bytes. CSR takes 24 bytes for values, 12 for column indices and 16 for row pointers, or 52 bytes before array and shape overhead. With ten nonzeros, the same CSR layout would take 136 bytes.",
    ),
    p(
      "A row sum can skip all the implicit zeros. Random lookups may require a search, though, and inserting a new entry can shift many values and change several pointers. Programs that build in COO and then convert to CSR must also account for conversion time and temporary memory.",
    ),
    h2("Real-World Applications of Sparse Matrices"),
    h3("Data Structures and Graphs"),
    p(
      "An adjacency matrix is a common sparse matrix example in data structures. Give each intersection a row and a column. Put a 1 at (i, j) if a road goes directly from i to j. With CSR, the column indices for row i give the destinations a driver can reach in one step.",
    ),
    h3("Machine Learning and Data Science"),
    p(
      "A common use of a sparse matrix in machine learning is counting words in documents. Each row represents a document and each column a word in the vocabulary. CSR helps retrieve the words in one review. CSC helps find all reviews containing a particular word.",
    ),
    h3("Scientific Computing"),
    p(
      "To model heat flow along a metal rod, divide it into a line of points. In a simple finite difference model, the equation at each interior point involves that point and its two neighbors. Ordering the points along the rod produces a tridiagonal system.",
    ),
    h2("Frequently Asked Questions"),
    h3("Can a sparse matrix contain a stored zero?"),
    p(
      "Yes. Updating an existing value to zero can leave its slot in the data structure. A stored-entry count can therefore exceed the mathematical nonzero count. Check for explicit zeros before using the array length to estimate density.",
    ),
    h3("Is a missing measurement the same as a zero?"),
    p(
      "No. A sensor reading of zero is an observation. A disconnected sensor gives no reading at all. Keep a separate mask of observed positions if the distinction matters.",
    ),
    h3("Does transposing a matrix change its sparsity?"),
    p(
      "No. Transposing A changes its shape to 4 × 3 and swaps each entry’s row and column. All nine zeros remain, so sparsity stays at 75%.",
    ),
  ],
};
