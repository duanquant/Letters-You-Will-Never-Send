const letterForm = document.getElementById("letter-form")
const statusMessage = document.getElementById("status")

letterForm.addEventListener("submit", (e) => {
    e.preventDefault()

    const title = document.getElementById("title").textContent
    const body = document.getElementById("body").textContent

    const buttonAction = e.submitter.value

    const letter = {
        title: title,
        body: body,
        visibility: action === "post" ? "public" : "private",
        recipientType: "unsent",
        recipientLabel: "",
        tags: [],
        status: "visible",
    }

    console.log("Letter: ", letter)

    statusMessage.textContent = buttonAction === "post" ? "Posted!" : "Saved!"

    letterForm.reset()
})
