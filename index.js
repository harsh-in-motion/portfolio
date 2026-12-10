// ------------ TAB SWITCHING ------------

const navButtons =
document.querySelectorAll(".nav-btn");

const pages =
document.querySelectorAll(".page");

navButtons.forEach(button => {

    button.addEventListener("click", () => {

        navButtons.forEach(btn =>
            {
                btn.classList.remove("active");
                btn.setAttribute("aria-selected", "false");
                btn.setAttribute("tabindex", "-1");
            }
        );

        pages.forEach(page =>
            page.classList.remove("active")
        );

        button.classList.add("active");
        button.setAttribute("aria-selected", "true");
        button.setAttribute("tabindex", "0");

        document
        .getElementById(button.dataset.target)
        .classList.add("active");

        window.scrollTo({ top: 0, left: 0, behavior: "auto" });

        if (button.dataset.target === "works") {
            resizeVideoFrame();
        }

        stopVideos();
    });
});

navButtons.forEach((button, index) => {
    button.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;

        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const nextIndex = (index + direction + navButtons.length) % navButtons.length;
        navButtons[nextIndex].focus();
        navButtons[nextIndex].click();
    });
});

// ------------ VIDEO PORTFOLIO ------------

// Replace with your videos

const videos = [
    "video2.mp4",
    "video3.mp4",
    "video4.mp4",
    "video5.mp4",
    "video6.mp4",
    "video7.mp4",
    "video8.mp4",
];

const video =
document.getElementById("portfolioVideo");

const aboutVideo =
document.querySelector(".about-video");

function updateAboutVideoEffects() {
    const shouldPauseEffects =
        window.matchMedia("(max-width: 680px)").matches &&
        !aboutVideo.paused &&
        !aboutVideo.ended;
    document.body.classList.toggle("about-video-playing", shouldPauseEffects);
}

aboutVideo.addEventListener("play", updateAboutVideoEffects);
aboutVideo.addEventListener("pause", updateAboutVideoEffects);
aboutVideo.addEventListener("ended", updateAboutVideoEffects);
window.addEventListener("resize", updateAboutVideoEffects);

function stopVideos() {
    [video, aboutVideo].forEach(media => {
        if (media && !media.paused) {
            media.pause();
        }
    });
}

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        stopVideos();
    }
});

const videoStatus =
document.getElementById("videoStatus");

function resizeVideoFrame() {
    if (!video.videoWidth || !video.videoHeight) return;

    const isCompactViewport =
        window.matchMedia("(max-width: 768px), (max-height: 500px)").matches;
    const isLandscapeViewport =
        window.matchMedia("(max-height: 500px) and (orientation: landscape)").matches;
    const availableWidth = Math.min(
        1000,
        wrapper.parentElement.clientWidth,
        window.innerWidth * 0.95
    );
    const availableHeight = isCompactViewport
        ? Math.min(
            window.innerHeight * 0.68,
            window.innerHeight - (isLandscapeViewport ? 260 : 280)
        )
        : Math.min(window.innerHeight * 0.68, window.innerHeight - 360, 760);
    if (availableWidth <= 0 || availableHeight <= 0) return;

    const scale = Math.min(
        availableWidth / video.videoWidth,
        availableHeight / video.videoHeight
    );

    wrapper.style.width = `${video.videoWidth * scale}px`;
    wrapper.style.height = `${video.videoHeight * scale}px`;
}

video.addEventListener("loadedmetadata", resizeVideoFrame);
window.addEventListener("resize", resizeVideoFrame);

video.addEventListener("error", () => {
    videoStatus.textContent =
        "This video could not be loaded. Use the arrows to try another video.";
    videoStatus.classList.add("visible");
});

video.addEventListener("playing", () => {
    videoStatus.textContent = "";
    videoStatus.classList.remove("visible");
});

video.addEventListener("loadeddata", () => {
    videoStatus.textContent = "";
    videoStatus.classList.remove("visible");
});

const indicators =
document.getElementById("indicators");
const videoCounter = document.getElementById("videoCounter");

let currentIndex = 0;

// Load Video

function loadVideo(index, playAfterLoad = false){

    video.pause();
    videoStatus.textContent = "";
    videoStatus.classList.remove("visible");
    video.src = videos[index];
    video.load();

    if (playAfterLoad) {
        const playPromise = video.play();

        if (playPromise) {
            playPromise.catch(() => {
                videoStatus.textContent =
                    "Press the play button to start this video.";
                videoStatus.classList.add("visible");
            });
        }
    }

    document
        .querySelectorAll(".dot")
        .forEach(dot => {
            dot.classList.remove("active");
            dot.setAttribute("aria-current", "false");
        });

    const activeDot = document.querySelector(
            `.dot[data-index="${index}"]`
        );
    if (activeDot) {
        activeDot.classList.add("active");
        activeDot.setAttribute("aria-current", "true");
    }

    if (videoCounter) {
        videoCounter.textContent =
            `${String(index + 1).padStart(2, "0")} / ${String(videos.length).padStart(2, "0")}`;
    }
}

// Create Indicators

videos.forEach((item,index)=>{

    const dot =
    document.createElement("button");

    dot.className = "dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Play video ${index + 1}`);
    dot.setAttribute("aria-current", "false");

    dot.dataset.index = index;

    dot.addEventListener("click",()=>{

        currentIndex=index;
        loadVideo(currentIndex, true);

    });

    indicators.appendChild(dot);

});

function nextVideo(){

    currentIndex++;

    if(currentIndex >= videos.length){
        currentIndex=0;
    }

    loadVideo(currentIndex, true);
}

function previousVideo(){

    currentIndex--;

    if(currentIndex < 0){
        currentIndex = videos.length-1;
    }

    loadVideo(currentIndex, true);
}

document
.getElementById("nextBtn")
.addEventListener("click",nextVideo);

document
.getElementById("prevBtn")
.addEventListener("click",previousVideo);

document.addEventListener("keydown", event => {
    if (!document.getElementById("works").classList.contains("active")) return;
    if (event.key === "ArrowRight") nextVideo();
    if (event.key === "ArrowLeft") previousVideo();
});

loadVideo(currentIndex, false);

// ------------ SWIPE GESTURES ------------

let touchStartX = 0;
let touchEndX = 0;

const wrapper =
document.getElementById("videoWrapper");

wrapper.addEventListener(
    "touchstart",
    e => {

        touchStartX =
        e.changedTouches[0].screenX;

    },
    false
);

wrapper.addEventListener(
    "touchend",
    e => {

        touchEndX =
        e.changedTouches[0].screenX;

        handleSwipe();

    },
    false
);

function handleSwipe(){

    const threshold = 50;

    if(
        touchStartX - touchEndX >
        threshold
    ){
        nextVideo();
    }

    if(
        touchEndX - touchStartX >
        threshold
    ){
        previousVideo();
    }
}
