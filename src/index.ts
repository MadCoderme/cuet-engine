type SceneProperties = {
    background?: string
}
type BoxProps = { w: number, h: number, x: number, y: number, color: string }
type TextProps = { text: string, x: number, y: number, color: string, font: string }
type SpriteProps = { x: number, y: number, w: number, h: number, texture: CanvasImageSource }
type GameObject = {
    type: 'rect' | 'circle' | 'text' | 'sprite' | 'texture',
    x: number
    y: number
    w?: number
    h?: number
    color?: string
    text?: string
    font?: string
    texture?: CanvasImageSource
    tPos?: { x: number, y: number } | null
    mass?: number
    targetlessMovement?: boolean
    velocity?: number
    vx?: number
    vy?: number
    a?: { x: number, y: number } | null
    animationStopped?: boolean
    resolve?: (value : any) => void
}
type GameObjectProps = {
    getIndex: () => number
    getObjectProperties: () => GameObject | null
    // setPosition: (x: number, y: number) => void
    // setSize: (w: number, h: number) => void
    // setColor: (color: string) => void
    // setMass: (mass: number) => void
    moveTo: (endX: number, endY: number, velocity: number) => Promise<any> | undefined
    moveWithVelocity: (vx: number | null, vy: number | null) => void
    addAcceleration: (ax: number, ay: number) => void
    stopAcceleration: () => void
    // animatedRotation: (angle: number, rate: number) => void
    // stopAnimation: () => void
    destroyObject: () => void
}


const clickEvent = (props : number, event: MouseEvent) => new CustomEvent('gameObjectClicked', { detail: { index: props, event } })
const dragEvent = (x: number, y: number) => new CustomEvent('drag', { detail: { x, y } })
const collisionEvent = (props: any) => new CustomEvent('collision', { detail: props })

export const Scene = (canvas: HTMLCanvasElement, properties: SceneProperties) => {
    const ctx = canvas.getContext('2d')
    let gameObjects: GameObject[] = []
    let collisionObjects: { obj1: number, obj2: number, collided?: boolean }[] = []

    let lastTime: number | null = null
    const draw = (time: number) => {
        if (!ctx) return

        if (lastTime != null) {
            const delta = time - lastTime
            if (delta >= 13) {
                if (properties.background) {
                    ctx.fillStyle = properties.background
                    ctx.fillRect(0, 0, canvas.width, canvas.height)
                    ctx.fillStyle = 'black'
                } else {
                    ctx.clearRect(0, 0, canvas.width, canvas.height)
                }

                for (let i = 0; i < gameObjects.length; i++) {
                    drawObjects(i)
                }

                if (collisionObjects.length > 0) {
                    checkCollision()
                }

                lastTime = time


            }
        } else lastTime = time
        window.requestAnimationFrame(draw)
    }

    window.requestAnimationFrame(draw)


    const drawObjects = (idx: number) => {
        if (!gameObjects[idx]) return
        const obj = gameObjects[idx]
        let { x, y, w, h, color, tPos, targetlessMovement, vx, vy, a } = obj

        if (a) {
            if (!gameObjects[idx].vx) gameObjects[idx].vx = 1
            if (!gameObjects[idx].vy) gameObjects[idx].vy = 1

            gameObjects[idx].vx += parseFloat((a.x / 10).toFixed(2))
            gameObjects[idx].vy += parseFloat((a.y / 10).toFixed(2))
        }

        if (tPos) {
            if (!vx) vx = 1
            if (!vy) vy = 1
            if (Math.floor(x) == tPos.x && Math.floor(y) == tPos.y) {
                gameObjects[idx].tPos = null
                gameObjects[idx].animationStopped = true
            }
            let xDiff = vx
            let yDiff = vy
            if (Math.abs(gameObjects[idx].x - tPos.x) < xDiff) {
                gameObjects[idx].x = tPos.x
            }
            if (Math.abs(gameObjects[idx].y - tPos.y) < yDiff) {
                gameObjects[idx].y = tPos.y
            }
            if (gameObjects[idx].x < tPos.x) {
                gameObjects[idx].x += xDiff
            }
            else if (gameObjects[idx].x > tPos.x) {
                gameObjects[idx].x -= xDiff
            }
            if (gameObjects[idx].y < tPos.y) {
                gameObjects[idx].y += yDiff
            }
            else if (gameObjects[idx].y > tPos.y) {
                gameObjects[idx].y -= yDiff
            }
        }
        else if (targetlessMovement) {
            gameObjects[idx].y += vy ?? 0
            gameObjects[idx].x += vx ?? 0
        }

        switch (obj.type) {
            case 'rect':
                drawBox(obj as BoxProps)
                break
            case 'circle':
                // Implement circle drawing logic here
                break
            case 'text':
                drawText(obj as TextProps)
                break;
            case 'sprite':
                drawSprite(obj as SpriteProps)
                break
            case 'texture':
                // Implement texture drawing logic here
                break
        }
    }

    const drawBox = ({ w, h, x, y, color }: BoxProps) => {
        if (!ctx) return
        ctx.fillStyle = color
        ctx?.fillRect(x, y, w, h)
        ctx.fillStyle = '#000'
    }

    const drawText = ({ text, x, y, color, font }: TextProps) => {
        if (!ctx) return
        ctx.fillStyle = color
        ctx.font = font
        ctx.fillText(text, x, y)
        ctx.font = ""
        ctx.fillStyle = '#000'
    }

    const drawSprite = ({ x, y, w, h, texture } : SpriteProps) => {
        if (!ctx) return
        w && h ? ctx.drawImage(texture, x, y, w, h)
                : ctx.drawImage(texture, x, y)
    }

    const newRect = (props: BoxProps) : GameObjectProps => {
        gameObjects.push({ type: 'rect', ...props })
        const idx = gameObjects.length - 1
        return {
            getIndex: () => idx,
            getObjectProperties: () => getObject(idx),
            // setPosition: (x, y) => setPosition(idx, x, y),
            // setSize: (w, h) => setSize(idx, w, h),
            // setColor: (color) => setColor(idx, color),
            // setMass: (mass) => setMass(idx, mass),
            moveTo: (endX: number, endY: number, velocity: number) => moveObject(idx, endX, endY, velocity),
            moveWithVelocity: (vx: number | null, vy: number | null) => moveWithoutTarget(idx, vx, vy),
            addAcceleration: (ax: number, ay: number) => addAcceleration(idx, ax, ay),
            stopAcceleration: () => stopAcceleration(idx),
            // animatedRotation: (angle, rate) => animatedRotation(idx, angle, rate),
            // stopAnimation: () => stopAnimation(idx),
            destroyObject: () => destroyObject(idx)
        }
    }

    const newText = (props : TextProps) : GameObjectProps => {
        gameObjects.push({ type: 'text', ...props })
        const idx = gameObjects.length - 1
        return {
            getIndex: () => idx,
            getObjectProperties: () => getObject(idx),
            // setPosition: (x, y) => setPosition(idx, x, y),
            // setFont: (font) => setFont(idx, font),
            // setColor: (color) => setColor(idx, color),
            moveTo: (endX : number, endY : number, velocity: number) => moveObject(idx, endX, endY, velocity),
            moveWithVelocity: (vx: number | null, vy: number | null) => moveWithoutTarget(idx, vx, vy),
            addAcceleration: (ax: number, ay: number) => addAcceleration(idx, ax, ay),
            stopAcceleration: () => stopAcceleration(idx),
            // animatedRotation: (angle, rate) => animatedRotation(idx, angle, rate),
            // stopAnimation: () => stopAnimation(idx),
            destroyObject: () => destroyObject(idx)
        }
    }

    const newSprite = (props: SpriteProps) => {
        gameObjects.push({ type: 'sprite', ...props })
        const idx = gameObjects.length - 1

        return {
            getIndex: () => idx,
            getObjectProperties: () => getObject(idx),
            // setPosition: (x, y) => setPosition(idx, x, y),
            // setSize: (w, h) => setSize(idx, w, h),
            // setMass: (mass) => setMass(idx, mass),
            moveTo: (endX : number, endY : number, velocity: number) => moveObject(idx, endX, endY, velocity),
            moveWithVelocity: (vx: number | null, vy: number | null) => moveWithoutTarget(idx, vx, vy),
            addAcceleration: (ax: number, ay: number) => addAcceleration(idx, ax, ay),
            stopAcceleration: () => stopAcceleration(idx),
            // animatedRotation: (angle, rate) => animatedRotation(idx, angle, rate),
            // stopAnimation: () => stopAnimation(idx),
            destroyObject: () => destroyObject(idx)
        }
    }

    const newTexture = (uri: string) => { 
        let img = new Image() 
        img.src = uri 
        return img 
    }

    const getObject = (index: number) : GameObject | null => {
        if (gameObjects[index]) {
            return gameObjects[index]
        }
        return null
    }

    const moveObject = (index : number, endX : number, endY : number, v : number) : Promise<any> | undefined => {
        if (!gameObjects[index]) return

        let y1 = gameObjects[index].y
        let x1 = gameObjects[index].x
        let angle = Math.atan2(Math.abs(endY - y1), Math.abs(endX - x1))
        let vx = v * Math.cos(angle)
        let vy = v * Math.sin(angle)

        return new Promise((resolve) => {
            if (!gameObjects[index]) return
            gameObjects[index].velocity = v
            gameObjects[index].vx = vx
            gameObjects[index].vy = vy
            gameObjects[index].tPos = { x: endX, y: endY }
            gameObjects[index].resolve = resolve
            gameObjects[index].animationStopped = false
        })
    }

    const moveWithoutTarget = (index : number, vx : number | null, vy : number | null) => {
        if (!gameObjects[index]) return
        if (vx) gameObjects[index].vx = vx;
        if (vy) gameObjects[index].vy = vy;
        gameObjects[index].targetlessMovement = true;
        gameObjects[index].tPos = null;
        gameObjects[index].animationStopped = false;
    }
    
    const addAcceleration = (index : number, ax : number, ay : number) => {
        if (!gameObjects[index]) return
        gameObjects[index].a = {
            x: ax,
            y: ay
        }
    }
    const stopAcceleration = (index : number) => {
        if (!gameObjects[index]) return
        gameObjects[index].a = null
        gameObjects[index].vx = 0
        gameObjects[index].vy = 0
    }

    const addForce = (index : number, fx : number, fy : number) => {
        if (!gameObjects[index]) return
        if (!gameObjects[index].mass) return

        if (gameObjects[index].a) {
            gameObjects[index].a.x += fx/gameObjects[index].mass
            gameObjects[index].a.y += fy/gameObjects[index].mass
        } else {
            gameObjects[index].a = {
                x: fx / gameObjects[index].mass,
                y: fy / gameObjects[index].mass
            }
        }
    }

    const enableCollision = (obj1 : GameObjectProps, obj2 : GameObjectProps) => {
        collisionObjects.push({ obj1: obj1.getIndex(), obj2: obj2.getIndex() })
    }
    const checkCollision = () => {
        collisionObjects.map((el, i) => {
            let rect1 = gameObjects[el.obj1]
            let rect2 = gameObjects[el.obj2]

            if (rect1 && rect2 && rect1.w && rect1.h && rect2.w && rect2.h)  {
                if (rect1.x <= rect2.x + rect2.w
                    && rect1.x + rect1.w >= rect2.x
                    && rect1.y <= rect2.y + rect2.h
                    && rect1.h + rect1.y >= rect2.y) {
                    if (!el.collided) {
                        if (collisionObjects[i])
                            collisionObjects[i].collided = true
                        document.dispatchEvent(collisionEvent(el))
                    }
                }
                else {
                    if (el.collided) {
                        if (collisionObjects[i])
                            collisionObjects[i].collided = false
                    }
                }
            }
        })
    }

    const handleKey = (key: string, handler: (e: KeyboardEvent) => void) => {
        document.addEventListener('keydown', (e) => {
            if (e.key === key) {
                e.preventDefault()
                handler(e)
            }
        })
    }

    canvas.addEventListener('click', (event : MouseEvent) => {
        gameObjects.map((obj, i) => {
            if (!obj.w || !obj.h) return
            if (event.clientX >= obj.x
                && event.clientY >= obj.y
                && event.clientX <= (obj.x + obj.w)
                && event.clientY <= (obj.y + obj.h)) {

                document.dispatchEvent(clickEvent(i, event))
            }
        })
    })

    canvas.addEventListener('touchmove', (event) => {
        if (event.touches && event.touches.length > 0) {
            let x = event.touches[0]?.pageX
            let y = event.touches[0]?.pageY
            if (x != undefined && y != undefined) document.dispatchEvent(dragEvent(x, y))
        }
    })

    const getObjectByIndex = (index: number) => {
        if (gameObjects[index]) {
            return gameObjects[index]
        }
        return null
    }

    const destroyObject = (index : number) => {
        gameObjects.splice(index, 1)
    }

    return { newRect, newText, newSprite, newTexture, getObject, moveObject, moveWithoutTarget, addAcceleration, stopAcceleration, addForce, enableCollision, handleKey, getObjectByIndex, destroyObject }
}