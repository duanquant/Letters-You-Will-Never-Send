const letterForm = document.getElementById("letter-form")
const statusMessage = document.getElementById("status")

letterForm.addEventListener("submit", (e) => {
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

    console.log("Letter: ", letter)

    statusMessage.textContent = buttonAction === "post" ? "Posted!" : "Saved!"

    letterForm.reset()
})
