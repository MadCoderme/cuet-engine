type SceneProperties = {
    background?: string;
};
type BoxProps = {
    w: number;
    h: number;
    x: number;
    y: number;
    color: string;
};
type TextProps = {
    text: string;
    x: number;
    y: number;
    color: string;
    font: string;
};
type SpriteProps = {
    x: number;
    y: number;
    w: number;
    h: number;
    texture: CanvasImageSource;
};
type GameObject = {
    type: 'rect' | 'circle' | 'text' | 'sprite' | 'texture';
    x: number;
    y: number;
    w?: number;
    h?: number;
    color?: string;
    text?: string;
    font?: string;
    texture?: CanvasImageSource;
    tPos?: {
        x: number;
        y: number;
    } | null;
    mass?: number;
    targetlessMovement?: boolean;
    velocity?: number;
    vx?: number;
    vy?: number;
    a?: {
        x: number;
        y: number;
    } | null;
    animationStopped?: boolean;
    resolve?: (value: any) => void;
};
type GameObjectProps = {
    getIndex: () => number;
    getObjectProperties: () => GameObject | null;
    moveTo: (endX: number, endY: number, velocity: number) => Promise<any> | undefined;
    moveWithVelocity: (vx: number | null, vy: number | null) => void;
    addAcceleration: (ax: number, ay: number) => void;
    stopAcceleration: () => void;
    destroyObject: () => void;
};
export declare const Scene: (canvas: HTMLCanvasElement, properties: SceneProperties) => {
    newRect: (props: BoxProps) => GameObjectProps;
    newText: (props: TextProps) => GameObjectProps;
    newSprite: (props: SpriteProps) => {
        getIndex: () => number;
        getObjectProperties: () => GameObject | null;
        moveTo: (endX: number, endY: number, velocity: number) => Promise<any> | undefined;
        moveWithVelocity: (vx: number | null, vy: number | null) => void;
        addAcceleration: (ax: number, ay: number) => void;
        stopAcceleration: () => void;
        destroyObject: () => void;
    };
    newTexture: (uri: string) => HTMLImageElement;
    getObject: (index: number) => GameObject | null;
    moveObject: (index: number, endX: number, endY: number, v: number) => Promise<any> | undefined;
    moveWithoutTarget: (index: number, vx: number | null, vy: number | null) => void;
    addAcceleration: (index: number, ax: number, ay: number) => void;
    stopAcceleration: (index: number) => void;
    addForce: (index: number, fx: number, fy: number) => void;
    enableCollision: (obj1: GameObjectProps, obj2: GameObjectProps) => void;
    handleKey: (key: string, handler: (e: KeyboardEvent) => void) => void;
    getObjectByIndex: (index: number) => GameObject | null;
    destroyObject: (index: number) => void;
};
export {};
//# sourceMappingURL=index.d.ts.map