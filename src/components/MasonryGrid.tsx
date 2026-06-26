import React from 'react';

interface MasonryGridProps {
    children: React.ReactNode;
    columns?: number;
}

/**
 * JS-distributed masonry grid that fills left-to-right across columns
 * (row-major order), so the most recent image appears top-left, then
 * top-middle, then top-right — not all stacked in column 1.
 *
 * We use a flex layout of column containers, distributing items
 * in round-robin (item 0 → col 0, item 1 → col 1, item 2 → col 2,
 * item 3 → col 0 …). This gives a natural left-to-right reading order.
 */
const MasonryGrid: React.FC<MasonryGridProps> = ({ children, columns: propColumns }) => {
    // Determine column count via CSS custom property fallback; we use
    // a simple responsive approach via inline style + media queries in globals.css
    const [localColumns, setLocalColumns] = React.useState(3);

    React.useLayoutEffect(() => {
        if (propColumns !== undefined) return;
        const update = () => {
            const w = window.innerWidth;
            if (w < 640) setLocalColumns(1);
            else if (w < 1024) setLocalColumns(2);
            else setLocalColumns(3);
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, [propColumns]);

    const columns = propColumns !== undefined ? propColumns : localColumns;

    const childArray = React.Children.toArray(children);

    // Distribute round-robin: item i goes to column (i % columns)
    // This keeps left-to-right, top-to-bottom reading order.
    const cols: React.ReactNode[][] = Array.from({ length: columns }, () => []);
    childArray.forEach((child, i) => {
        cols[i % columns].push(child);
    });

    return (
        <div
            style={{
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start',
            }}
        >
            {cols.map((col, ci) => (
                <div
                    key={ci}
                    style={{
                        flex: '1 1 0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem',
                        minWidth: 0,
                    }}
                >
                    {col}
                </div>
            ))}
        </div>
    );
};

export default MasonryGrid;