const URL = "../model/";

let model;
let webcam;
let maxPredictions;

let startTime;
let exerciseCompleted = false;
let timerInterval;

async function init() {

    const modelURL =
        URL + "model.json";

    const metadataURL =
        URL + "metadata.json";

    model = await tmPose.load(
        modelURL,
        metadataURL
    );

    maxPredictions =
        model.getTotalClasses();

    console.log(
        "Model Loaded Successfully"
    );

    console.log(
        "Classes:",
        maxPredictions
    );

    await setupWebcam();

    startTime = Date.now();

    timerInterval =
        setInterval(
            updateTimer,
            1000
        );
}

async function setupWebcam() {

    const size = 500;

    webcam = new tmPose.Webcam(
        size,
        size,
        true
    );

    await webcam.setup();

    await webcam.play();

    document
        .getElementById(
            "webcam-container"
        )
        .appendChild(
            webcam.canvas
        );

    window.requestAnimationFrame(
        loop
    );
}

async function loop() {

    if (
        exerciseCompleted
    ) {
        return;
    }

    webcam.update();

    await predict();

    window.requestAnimationFrame(
        loop
    );
}

function updateTimer() {

    if (
        exerciseCompleted
    ) {
        return;
    }

    const elapsedSeconds =
        Math.floor(
            (
                Date.now()
                -
                startTime
            ) / 1000
        );

    const mins =
        Math.floor(
            elapsedSeconds / 60
        );

    const secs =
        elapsedSeconds % 60;

    document.getElementById(
        "timer"
    ).innerText =

        String(mins)
            .padStart(2, '0')

        + ":"

        +

        String(secs)
            .padStart(2, '0');
}

async function predict() {

    const {
        pose,
        posenetOutput
    } = await model.estimatePose(
        webcam.canvas
    );

    const prediction =
        await model.predict(
            posenetOutput
        );

    let highest =
        prediction[0];

    for (
        let i = 1;
        i < prediction.length;
        i++
    ) {

        if (
            prediction[i].probability >
            highest.probability
        ) {

            highest =
                prediction[i];
        }
    }

    const confidence =
        (
            highest.probability * 100
        ).toFixed(1);

    document.getElementById(
        "prediction"
    ).innerText =
        highest.className;

    document.getElementById(
        "confidence"
    ).innerText =
        confidence + "%";

    const selectedExercise =
        localStorage.getItem(
            "selectedExercise"
        );

    console.log(
        "Selected:",
        selectedExercise
    );

    console.log(
        "Predicted:",
        highest.className
    );

    console.log(
        "Confidence:",
        confidence
    );

    let feedback =
        "Perform the selected exercise";

    if (
        highest.className ===
        selectedExercise
    ) {

        feedback =
            "Correct exercise detected";

        if (
            Number(confidence) >= 95 &&
            !exerciseCompleted
        ) {

            exerciseCompleted =
                true;

            clearInterval(
                timerInterval
            );

            webcam.stop();

            feedback =
                "Exercise Completed Successfully ✓";
        }
    }

    document.getElementById(
        "feedback"
    ).innerText =
        feedback;
}

init();