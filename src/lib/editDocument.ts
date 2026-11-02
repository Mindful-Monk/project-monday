export type EditPoint = [number, number];
export type EditElement =
    | { id: string; kind: 'draw' | 'erase'; points: EditPoint[]; color: string; size: number }
    | { id: string; kind: 'rectangle' | 'ellipse' | 'arrow'; start: EditPoint; end: EditPoint; color: string; size: number }
    | { id: string; kind: 'text' | 'comment'; point: EditPoint; text: string; color: string; size: number };
export type EditAction = 'remove-background';
export interface EditDocument { elements: EditElement[]; removeBackground: boolean; resize?: boolean; brushSize?: number; }
export interface InlineEditOptions { document: EditDocument; references: string[]; aspectRatio: string; action?: EditAction; }
export const EMPTY_EDIT_DOCUMENT: EditDocument = { elements: [], removeBackground: false };
export const MAX_EDIT_ELEMENTS = 24;
export const MAX_EDIT_POINTS = 128;
/** Diameters are relative to the longest image edge, so preview and export agree. */
export const MIN_EDIT_BRUSH_SIZE = .004;
export const MAX_EDIT_BRUSH_SIZE = .24;
export const DEFAULT_EDIT_BRUSH_SIZE = .09;
export const EDIT_ERASE_COLOR = '#3b82f6';
export const EDIT_COMMENT_COLOR = '#3b82f6';
export const EDIT_ERASE_OPACITY = .4;
export const EDIT_DRAW_OPACITY = .8;
export type EditStrokeCommand =
    | { kind: 'move'; point: EditPoint }
    | { kind: 'line'; point: EditPoint }
    | { kind: 'quadratic'; control: EditPoint; point: EditPoint };
export function editStrokeOpacity(kind: 'draw' | 'erase') { return kind === 'erase' ? EDIT_ERASE_OPACITY : EDIT_DRAW_OPACITY; }
/** Midpoint curves give a rounded continuous brush without changing stored points. */
export function editStrokeCommands(points: EditPoint[], width: number, height: number): EditStrokeCommand[] {
    if (!points.length) return [];
    const pixels = points.map(([x, y]) => [x * width, y * height] as EditPoint);
    const commands: EditStrokeCommand[] = [{ kind: 'move', point: pixels[0] }];
    if (pixels.length === 1) return commands;
    if (pixels.length === 2) return [...commands, { kind: 'line', point: pixels[1] }];
    const midpoint = (a: EditPoint, b: EditPoint): EditPoint => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    commands.push({ kind: 'line', point: midpoint(pixels[0], pixels[1]) });
    for (let index = 1; index < pixels.length - 1; index++) commands.push({ kind: 'quadratic', control: pixels[index], point: midpoint(pixels[index], pixels[index + 1]) });
    commands.push({ kind: 'line', point: pixels[pixels.length - 1] });
    return commands;
}
export function editStrokePath(points: EditPoint[], width: number, height: number): string {
    return editStrokeCommands(points, width, height).map(command => command.kind === 'quadratic'
        ? `Q${command.control[0]} ${command.control[1]} ${command.point[0]} ${command.point[1]}`
        : `${command.kind === 'move' ? 'M' : 'L'}${command.point[0]} ${command.point[1]}`).join(' ');
}
function segmentDistance(point: EditPoint, start: EditPoint, end: EditPoint): number {
    const dx = end[0] - start[0], dy = end[1] - start[1];
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? Math.min(1, Math.max(0, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared)) : 0;
    return Math.hypot(point[0] - start[0] - t * dx, point[1] - start[1] - t * dy);
}
/** The annotation eraser has a real radius and works between browser hit targets. */
export function hitEditElement(element: EditElement, point: EditPoint, width: number, height: number, diameter: number): boolean {
    const unit = Math.max(width, height);
    const at: EditPoint = [point[0] * width, point[1] * height];
    const radius = Math.max(0, diameter) * unit / 2;
    const xy = ([x, y]: EditPoint): EditPoint => [x * width, y * height];
    if ('point' in element) {
        const [x, y] = xy(element.point);
        if (element.kind === 'comment') return Math.hypot(at[0] - x, at[1] - y) <= radius + unit * .018;
        const height = element.size * unit, textWidth = Math.max(height * .4, element.text.length * height * .62);
        const dx = Math.max(x - at[0], 0, at[0] - x - textWidth), dy = Math.max(y - at[1], 0, at[1] - y - height);
        return Math.hypot(dx, dy) <= radius;
    }
    const distance = radius + element.size * unit / 2;
    const touches = (start: EditPoint, end: EditPoint) => segmentDistance(at, start, end) <= distance;
    if ('points' in element) {
        const commands = editStrokeCommands(element.points, width, height);
        let previous = commands[0]?.point;
        if (!previous) return false;
        if (Math.hypot(at[0] - previous[0], at[1] - previous[1]) <= distance) return true;
        for (const command of commands.slice(1)) {
            if (command.kind === 'quadratic') {
                const start = previous;
                // Sample the same curve used by SVG/canvas, rather than the unsmoothed polyline.
                for (let step = 1; step <= 12; step++) {
                    const t = step / 12, inverse = 1 - t;
                    const next: EditPoint = [inverse * inverse * start[0] + 2 * inverse * t * command.control[0] + t * t * command.point[0], inverse * inverse * start[1] + 2 * inverse * t * command.control[1] + t * t * command.point[1]];
                    if (touches(previous, next)) return true;
                    previous = next;
                }
            } else {
                if (touches(previous, command.point)) return true;
                previous = command.point;
            }
        }
        return false;
    }
    const [x, y] = xy(element.start), [endX, endY] = xy(element.end);
    if (element.kind === 'rectangle') return touches([x, y], [endX, y]) || touches([endX, y], [endX, endY]) || touches([endX, endY], [x, endY]) || touches([x, endY], [x, y]);
    if (element.kind === 'ellipse') {
        const centerX = (x + endX) / 2, centerY = (y + endY) / 2, rx = Math.abs(endX - x) / 2, ry = Math.abs(endY - y) / 2;
        if (!rx || !ry) return touches([x, y], [endX, endY]);
        let previous: EditPoint = [centerX + rx, centerY];
        for (let step = 1; step <= 48; step++) {
            const angle = step * Math.PI * 2 / 48, next: EditPoint = [centerX + rx * Math.cos(angle), centerY + ry * Math.sin(angle)];
            if (touches(previous, next)) return true;
            previous = next;
        }
        return false;
    }
    const angle = Math.atan2(endY - y, endX - x), head = unit * .025;
    return touches([x, y], [endX, endY]) || touches([endX - head * Math.cos(angle - .5), endY - head * Math.sin(angle - .5)], [endX, endY]) || touches([endX, endY], [endX - head * Math.cos(angle + .5), endY - head * Math.sin(angle + .5)]);
}
export function editPoint(x: number, y: number): EditPoint {
    return [x, y].map(value => Math.round(Math.min(1, Math.max(0, value)) * 10000) / 10000) as EditPoint;
}
export function hasEditGuide(document: EditDocument) { return document.elements.some(element => element.kind !== 'comment' || element.text.trim()); }
export function hasEditRequest(document: EditDocument, prompt: string) {
    return prompt.trim().length >= 3 || document.removeBackground || Boolean(document.resize) || document.elements.some(element => element.kind === 'erase' || element.kind === 'comment' && element.text.trim().length > 0 || element.kind === 'text' && element.text.trim().length > 0);
}
export function buildEditPrompt(prompt: string, document: EditDocument, aspectRatio = '16:9', originalAspectRatio = '16:9'): string {
    const instructions = [prompt.trim()];
    if (document.removeBackground) instructions.push('Remove the background completely. Keep the subject and its edges intact and return a transparent background.');
    if (document.resize || aspectRatio !== originalAspectRatio) instructions.push(`Resize and reframe the original image to ${aspectRatio}. Preserve the subject and important details, extending the surroundings naturally if needed.`);
    if (document.elements.some(element => element.kind === 'erase')) instructions.push('Remove the objects or areas covered by the broad highlighted erase strokes in the guide. The selection may be blue or a legacy pink mark. Fill those areas naturally to match the surroundings.');
    const comments = document.elements.filter(element => element.kind === 'comment');
    comments.forEach((element, index) => {
        if (element.kind === 'comment' && element.text.trim()) instructions.push(`Comment ${index + 1} at ${Math.round(element.point[0] * 100)}% from the left and ${Math.round(element.point[1] * 100)}% from the top: ${element.text.trim()}`);
    });
    document.elements.forEach(element => {
        if (element.kind === 'text' && element.text.trim()) instructions.push(`Add the text "${element.text.trim()}" at ${Math.round(element.point[0] * 100)}% from the left and ${Math.round(element.point[1] * 100)}% from the top, using color ${element.color}.`);
    });
    if (hasEditGuide(document)) instructions.push('The first image is the untouched original. The last image is an annotated guide to the requested changes. Use its drawn marks, shapes, text and numbered comment pins to locate and understand the edits. Remove freehand/shape guide strokes and numbered pins from the final image; keep text explicitly requested above. Preserve all unrelated image content.');
    return instructions.filter(Boolean).join('\n\n');
}
export function moveEditElement(element: EditElement, dx: number, dy: number): EditElement {
    const points = 'points' in element ? element.points : 'start' in element ? [element.start, element.end] : [element.point];
    const shiftX = Math.max(-Math.min(...points.map(point => point[0])), Math.min(1 - Math.max(...points.map(point => point[0])), dx));
    const shiftY = Math.max(-Math.min(...points.map(point => point[1])), Math.min(1 - Math.max(...points.map(point => point[1])), dy));
    const move = (point: EditPoint) => editPoint(point[0] + shiftX, point[1] + shiftY);
    if ('points' in element) return { ...element, points: element.points.map(move) };
    if ('start' in element) return { ...element, start: move(element.start), end: move(element.end) };
    return { ...element, point: move(element.point) };
}
export function appendEditPoint(points: EditPoint[], point: EditPoint): EditPoint[] {
    const last = points.at(-1);
    if (last && Math.hypot(last[0] - point[0], last[1] - point[1]) < .002) return points;
    const bounded = points.length >= MAX_EDIT_POINTS ? points.filter((_, index) => index % 2 === 0) : points;
    return [...bounded, point];
}
