import { editStrokeCommands, editStrokeOpacity, EDIT_COMMENT_COLOR, type EditDocument, type EditPoint } from './editDocument';

/** Render only at submission. The editor itself uses vectors rather than bitmap snapshots. */
export async function renderEditGuide(projectId: string, document: EditDocument, source?: string): Promise<Blob> {
    const response = await fetch(`/api/projects/${projectId}/edit-image${source ? `?source=${encodeURIComponent(source)}` : ''}`, { credentials: 'same-origin', cache: 'no-store' });
    if (!response.ok) {
        let message = 'Could not prepare the image for markup. Please try again.';
        try { const error = await response.json(); if (typeof error.message === 'string') message = error.message; } catch {}
        throw new Error(message);
    }
    const original = await createImageBitmap(await response.blob());
    try {
        const scale = Math.min(1, 1536 / Math.max(original.width, original.height));
        const canvas = window.document.createElement('canvas'); canvas.width = Math.round(original.width * scale); canvas.height = Math.round(original.height * scale);
        const context = canvas.getContext('2d'); if (!context) throw new Error('Your browser could not prepare markup.');
        context.drawImage(original, 0, 0, canvas.width, canvas.height);
        const unit = Math.max(canvas.width, canvas.height);
        const xy = (point: EditPoint): EditPoint => [point[0] * canvas.width, point[1] * canvas.height];
        let comment = 0;
        for (const element of document.elements) {
            context.save(); context.strokeStyle = element.color; context.fillStyle = element.color; context.lineWidth = element.size * unit; context.lineCap = 'round'; context.lineJoin = 'round';
            if ('points' in element) {
                const commands = editStrokeCommands(element.points, canvas.width, canvas.height); context.beginPath(); context.globalAlpha = editStrokeOpacity(element.kind);
                if (element.points.length === 1) { const [x, y] = commands[0].point; context.arc(x, y, context.lineWidth / 2, 0, Math.PI * 2); context.fill(); }
                else {
                    for (const command of commands) {
                        if (command.kind === 'move') context.moveTo(...command.point);
                        else if (command.kind === 'line') context.lineTo(...command.point);
                        else context.quadraticCurveTo(...command.control, ...command.point);
                    }
                    context.stroke();
                }
            } else if ('start' in element) {
                const [x, y] = xy(element.start), [endX, endY] = xy(element.end); context.beginPath();
                if (element.kind === 'rectangle') context.rect(x, y, endX - x, endY - y);
                if (element.kind === 'ellipse') context.ellipse((x + endX) / 2, (y + endY) / 2, Math.max(.1, Math.abs(endX - x) / 2), Math.max(.1, Math.abs(endY - y) / 2), 0, 0, Math.PI * 2);
                if (element.kind === 'arrow') {
                    const angle = Math.atan2(endY - y, endX - x), head = unit * .025;
                    context.moveTo(x, y); context.lineTo(endX, endY);
                    context.moveTo(endX - head * Math.cos(angle - .5), endY - head * Math.sin(angle - .5)); context.lineTo(endX, endY); context.lineTo(endX - head * Math.cos(angle + .5), endY - head * Math.sin(angle + .5));
                }
                context.stroke();
            } else {
                const [x, y] = xy(element.point);
                if (element.kind === 'comment') {
                    comment++; context.beginPath(); context.arc(x, y, unit * .018, 0, Math.PI * 2); context.fillStyle = EDIT_COMMENT_COLOR; context.fill();
                    context.fillStyle = '#ffffff'; context.font = `600 ${unit * .022}px sans-serif`; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText(String(comment), x, y);
                } else { context.font = `600 ${element.size * unit}px sans-serif`; context.textBaseline = 'top'; context.fillText(element.text, x, y); }
            }
            context.restore();
        }
        return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not export markup.')), 'image/png'));
    } finally { original.close(); }
}
