const letterForm = document.getElementById("letter-form")
const statusMessage = document.getElementById("status")

letterForm.addEventListener("submit", async (e) => {
    e.preventDefault()

    const title = document.getElementById("title").value
    const body = document.getElementById("body").value

    const buttonAction = e.submitter.value

    const letter = {
        title: title,
        body: body,
        visibility: buttonAction === "post" ? "public" : "private",
        recipientType: "unsent",
        recipientLabel: "",
        tags: [],
        status: "visible",
    }

    // will likely move this to index.js when we decide how we want to display letters
    try {
        const response = await fetchJSON("/api/letters", {
            method: "POST",
            body: letter,
        });
        console.log("server response:", response);

        statusMessage.textContent = buttonAction === "post" ? "Posted!" : "Saved!";
        letterForm.reset();
    } catch (err) {
        console.error(err);
        statusMessage.textContent = "Error posting letter";
    }

})
