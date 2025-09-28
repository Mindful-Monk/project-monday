import React, { useEffect, useState } from 'react';

interface MasonryGridProps {
    children: React.ReactNode;
}

const MasonryGrid2: React.FC<MasonryGridProps> = ({ children }) => {
    const [columns, setColumns] = useState(4);

    useEffect(() => {
        const updateColumns = () => {
            const width = window.innerWidth;
            let newColumns;
            if (width < 768) newColumns = 3;
            else if (width < 1024) newColumns = 4;
            else newColumns = 4;

            setColumns(newColumns);
        };

        updateColumns();
        window.addEventListener('resize', updateColumns);
        return () => window.removeEventListener('resize', updateColumns);
    }, []);

    // Simple row-first distribution: fill left-to-right, then next row
    const childArray = React.Children.toArray(children);
    const columnArrays = Array.from({ length: columns }, () => [] as React.ReactNode[]);

    // Distribute items row by row (left to right, then next row)
    childArray.forEach((child, index) => {
        const columnIndex = index % columns;
        columnArrays[columnIndex].push(child);
    });

    return (
        <div className="flex gap-4 items-start">
            {columnArrays.map((column, columnIndex) => (
                <div key={columnIndex} className="flex-1 flex flex-col gap-4">
                    {column}
                </div>
            ))}
        </div>
    );
};

export default MasonryGrid2;