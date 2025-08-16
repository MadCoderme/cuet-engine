const TeJS = {
    s: null,
    setScene(scene) {
        s = scene 
    },
    getScene() {
        return s
    },
    createScene(canvas, options) {
        this.setScene(createScene(canvas, options))
        return this.getScene()
    },
    createRect(props) {
        return this.getScene().newRect(props)
    },
    createSprite(props) {
        return this.getScene().newSprite(props)
    }
}


const clickEvent = (props) => new CustomEvent('gameObjectClicked', { detail: { index: props } })
const dragEvent = (x, y) => new CustomEvent('drag', { detail: { x, y } })
const collisionEvent = (props) => new CustomEvent('collision', { detail: props })



const createScene = (canvas, options) => {
    var gameObjects = []
    var collisionObjects = []
    var properties = {}

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if(options) {
        const { background } = options
        if (background) {
            properties.background = background
        } 
    }

    //Canvas Listeners

    canvas.addEventListener('click', (event) => {
        gameObjects.map((obj, i) => {
            if (event.clientX >= obj.x
                && event.clientY >= obj.y
                && event.clientX <= (obj.x + obj.w)
                && event.clientY <= (obj.y + obj.h)
            ) {
                document.dispatchEvent(clickEvent(i))
            }
        })
    });

    canvas.addEventListener('touchmove', (event) => {
        let x = event.touches[0].pageX
        let y = event.touches[0].pageY

        document.dispatchEvent(dragEvent(x, y))
    });
    


    //Main Draw Functions
    let lastTime = null
    const draw = (time) => {
        if(lastTime != null) {
            const delta = time - lastTime
            if(delta >= 13) {
                if(properties.background) {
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
            }
        }
        
        lastTime = time
        window.requestAnimationFrame(draw)
    }
    
    window.requestAnimationFrame(draw)
    
    const drawObjects = (i) => {
        const { 
            x, y, w, h, a, animationStopped,
            targetlessMovement, texture,
            rotate, rotationRate, rotationTarget,
            vx, vy, tPos, color, text, font,
            resolve 
        } = gameObjects[i]

        if (animationStopped == false) {

            if (a) {
                gameObjects[i].vx += +(a.x / 10).toFixed(1)
                gameObjects[i].vy += +(a.y / 10).toFixed(1)
            }

            if (tPos) {

                if (parseInt(x) == tPos.x
                    && parseInt(y) == tPos.y) {
                    resolve()

                    gameObjects[i].tPos = {}
                    gameObjects[i].animationStopped = true
                }

                let xDiff = vx
                let yDiff = vy

                if (Math.abs(gameObjects[i].x - tPos.x) < xDiff) {
                    gameObjects[i].x = tPos.x

                }

                if (Math.abs(gameObjects[i].y - tPos.y) < yDiff) {
                    gameObjects[i].y = tPos.y

                }

                if (gameObjects[i].x < tPos.x) {
                    gameObjects[i].x += xDiff
                } else if (gameObjects[i].x > tPos.x) {
                    gameObjects[i].x -= xDiff
                }

                if (gameObjects[i].y < tPos.y) {
                    gameObjects[i].y += yDiff
                } else if (gameObjects[i].y > tPos.y) {
                    gameObjects[i].y -= yDiff
                }

            } else if (targetlessMovement) {

                gameObjects[i].y += vy
                gameObjects[i].x += vx

            }
            
            if (rotationRate > 0) {

                let diff = Math.abs(rotationTarget - rotate)
                if (diff < rotationRate) {
                    gameObjects[i].rotate = rotationTarget
                    gameObjects[i].rotationTarget = 0
                    gameObjects[i].rotationRate = 0
                    //gameObjects[i].animationStopped = true
                }

                if (rotate == rotationTarget) {
                    //gameObjects[i].animationStopped = true
                    gameObjects[i].rotationTarget = 0
                    gameObjects[i].rotationRate = 0
                } else {
                    if (rotationTarget > rotate)
                        gameObjects[i].rotate += rotationRate
                    else gameObjects[i].rotate -= rotationRate
                }

            }
        }

        if (texture) {

            w && h ? ctx.drawImage(texture, x, y, w, h)
                : ctx.drawImage(texture, x, y)

        } else if (text) {
            ctx.font = font
            ctx.fillText(text, x, y)
            ctx.font = ""
        } else {

            color ? ctx.fillStyle = color : null

            if (rotate > 0) {
                ctx.save()
                ctx.translate(x + w / 2, y + h / 2);
                ctx.rotate(rotate * Math.PI / 180);
                ctx.fillRect(-gameObjects[i].w,
                    -gameObjects[i].h, w, h)
            } else {
                ctx.fillRect(x, y, w, h)
            }

            if (rotate > 0) ctx.restore()
            ctx.fillStyle = "black"

        }

    }


    //Game Object Creation

    const newRect = ({w, h, x, y, color, rotate, mass}) => {
        gameObjects.push({ w, h, x, y, color, rotate, mass })
        const idx = gameObjects.length - 1

        return {
            getIndex: () => idx,
            getObjectProperties: () => getObjectProperties(idx),
            setPosition: (x, y) => setPosition(idx, x, y),
            setSize: (w, h) => setSize(idx, w, h),
            setColor: (color) => setColor(idx, color),
            setMass: (mass) => setMass(idx, mass),
            moveObject: (endX, endY, v) => moveObject(idx, endX, endY, v),
            moveWithoutTarget: (vx, vy) => moveWithoutTarget(idx, vx, vy),
            addAcceleration: (ax, ay) => addAcceleration(idx, ax, ay),
            stopAcceleration: () => stopAcceleration(idx),
            animatedRotation: (angle, rate) => animatedRotation(idx, angle, rate),
            stopAnimation: () => stopAnimation(idx),
            destroyObject: () => destroyObject(idx)
        }
    }

    const newText = ({x, y, color, rotate, font, text}) => {
        gameObjects.push({ x, y, color, rotate, font, text })
        const idx = gameObjects.length - 1

        return {
            getIndex: () => idx,
            getObjectProperties: () => getObjectProperties(idx),
            setPosition: (x, y) => setPosition(idx, x, y),
            setFont: (font) => setFont(idx, font),
            setColor: (color) => setColor(idx, color),
            moveObject: (endX, endY, v) => moveObject(idx, endX, endY, v),
            moveWithoutTarget: (vx, vy) => moveWithoutTarget(idx, vx, vy),
            addAcceleration: (ax, ay) => addAcceleration(idx, ax, ay),
            stopAcceleration: () => stopAcceleration(idx),
            animatedRotation: (angle, rate) => animatedRotation(idx, angle, rate),
            stopAnimation: () => stopAnimation(idx),
            destroyObject: () => destroyObject(idx)
        }
    }

    const newSprite = ({w, h, x, y, texture}) => {
        gameObjects.push({ w, h, x, y, texture })
        const idx = gameObjects.length - 1

        return {
            getIndex: () => idx,
            getObjectProperties: () => getObjectProperties(idx),
            setPosition: (x, y) => setPosition(idx, x, y),
            setSize: (w, h) => setSize(idx, w, h),
            setMass: (mass) => setMass(idx, mass),
            moveObject: (endX, endY, v) => moveObject(idx, endX, endY, v),
            moveWithoutTarget: (vx, vy) => moveWithoutTarget(idx, vx, vy),
            addAcceleration: (ax, ay) => addAcceleration(idx, ax, ay),
            stopAcceleration: () => stopAcceleration(idx),
            animatedRotation: (angle, rate) => animatedRotation(idx, angle, rate),
            stopAnimation: () => stopAnimation(idx),
            destroyObject: () => destroyObject(idx)
        }
    }


    //Game Object Manipulation

    const getObjectProperties = (index) => {
        return this.gameObjects[index]
    }

    const setSize = (index, w, h) => {
        this.gameObjects[index].w = w
        this.gameObjects[index].h = h
    }

    const setPosition = (index, x, y) => {
        gameObjects[index].x = x
        gameObjects[index].y = y
    }

    const setFont = (index, f) =>  {
        gameObjects[index].font = f
    }

    const setColor = (index, c) =>  {
        gameObjects[index].color = c
    }

    const setMass = (index, mass) => {
        gameObjects[index].mass = mass
    }

    const moveObject = (index, endX, endY, v) => {

        let y1 = gameObjects[index].y
        let x1 = gameObjects[index].x

        let angle = Math.atan2(Math.abs(endY - y1), Math.abs(endX - x1))

        let vx = v * Math.cos(angle)
        let vy = v * Math.sin(angle)


        return new Promise((resolve) => {
            gameObjects[index].v = v
            gameObjects[index].vx = vx
            gameObjects[index].vy = vy
            gameObjects[index].tPos = { x: endX, y: endY }


            gameObjects[index].resolve = resolve

            gameObjects[index].animationStopped = false

        })
    }

    const moveWithoutTarget = (index, vx, vy) => {
        gameObjects[index].vx = vx
        gameObjects[index].vy = vy
        gameObjects[index].targetlessMovement = true
        gameObjects[index].tPos = null


        gameObjects[index].animationStopped = false
    }

    const stopAnimation = (index) => {
        gameObjects[index].animationStopped = true
    }

    const destroyObject = (index) => {
        gameObjects.splice(index, 1)
    }

    const addAcceleration = (index, ax, ay) => {
        gameObjects[index].a = {
            x: ax,
            y: ay
        }
    }

    const stopAcceleration = (index) => {
        gameObjects[index].a = null
        gameObjects[index].vx = 0
        gameObjects[index].vy = 0
    }


    const animatedRotation = (idx, rotation, rate) => {
        if (!gameObjects[idx].rotate) {
            gameObjects[idx].rotate = 0
        }

        gameObjects[idx].rotationTarget = rotation
        gameObjects[idx].rotationRate = parseFloat((rate / 10).toFixed(1))
        gameObjects[idx].animationStopped = false
    }


    //Simulation and Essential Functionalities

    const enableCollision = (obj1, obj2) => {
        collisionObjects.push({ obj1: obj1.getIndex(), obj2: obj2.getIndex() })
    }

    const checkCollision = () => {
        collisionObjects.map((el, i) => {

            let rect1 = gameObjects[el.obj1]
            let rect2 = gameObjects[el.obj2]

            if (rect1.x <= rect2.x + rect2.w
                && rect1.x + rect1.w >= rect2.x
                && rect1.y <= rect2.y + rect2.h
                && rect1.h + rect1.y >= rect2.y) {
                    if (!el.collided) {
                        collisionObjects[i].collided = true
                        dispatchEvent(collisionEvent(el))
                    }
            } else {
                if (el.collided) {
                    collisionObjects[i].collided = false
                }
            }
        })
    }

    const calcVelocityAfterCollision = (obj1, obj2) => {
        const f = gameObjects[obj1.getIndex()]
        const s = gameObjects[obj2.getIndex()]
        const fw = f.mass
        const sw = s.mass
        let fv = {
            vx: f.vx,
            vy: f.vy
        }
        let sv = {
            vx: s.vx,
            vy: s.vy
        }

        if (!fv.vx) {
            fv.vx = 0
        }

        if (!sv.vx) {
            sv.vx = 0
        }

        if (!fv.vy) {
            fv.vy = 0
        }

        if (!sv.vy) {
            sv.vy = 0
        }

        let v1x = (((fw - sw) * fv.vx) + 2 * sw * sv.vx) / (fw + sw)
        let v1y = (((fw - sw) * fv.vy) + 2 * sw * sv.vy) / (fw + sw)

        let v2x = (((fw - sw) * sv.vx) + 2 * fw * fv.vx) / (fw + sw)
        let v2y = (((fw - sw) * sv.vy) + 2 * fw * fv.vy) / (fw + sw)

        return {
            v1x, v1y, v2x, v2y
        }

    }

    const getAllGameObjects = () => {
        return gameObjects
    }
    

    return {
        newRect,
        enableCollision,
        getAllGameObjects,
        calcVelocityAfterCollision
    }
}
