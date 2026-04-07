const api = "https://thecocktaildb.com/api/json/v1/1/search.php"
const imgPlaceholder = "https://placehold.co/600?text=NO+IMAGE"

const showLoading = (container, spinner) => {
  spinner.classList.remove("d-none")
  container.classList.add("d-none")
}

const hideLoading = (container, spinner) => {
  spinner.classList.add("d-none")
  container.classList.remove("d-none")
}

const getCocktails = async (search) => {
  try {
    const response = await fetch(`${api}?s=${search}`)
    return await response.json()
  } catch (err) {
    console.error(err)
    return []
  }
}

const getIngredients = (drink) => {
  return Object.entries(drink)
    .filter(
      ([index, value]) => index.startsWith("strIngredient") && value !== null,
    )
    .map((ingredient) => ingredient[1])
}

const createDrinkCard = (drink) => {
  const card = document.createElement("div")

  const image = document.createElement("img")
  image.classList.add("img-fluid", "rounded", "shadow-sm")
  image.src = drink.strDrinkThumb ?? imgPlaceholder
  image.onerror = () => {
    image.src = imgPlaceholder
  }
  image.alt = drink.strDrink

  const title = document.createElement("h3")
  title.classList.add("my-2", "h6")
  title.innerText = drink.strDrink

  const ingredients = document.createElement("ul")
  ingredients.classList.add("list-group", "my-2")

  getIngredients(drink).forEach((ingredient) => {
    const li = document.createElement("li")
    li.classList.add("list-group-item")
    li.innerText = ingredient
    ingredients.appendChild(li)
  })

  const instructions = document.createElement("p")
  instructions.classList.add(
    "text-justify",
    "ps-3",
    "p-2",
    "border",
    "rounded",
    "h-100",
    "h6",
  )
  instructions.innerText = drink.strInstructions

  card.append(image, title, ingredients, instructions)
  return card
}

const generateEmptyState = (message) => {
  const p = document.createElement("p")
  p.classList.add("text-center", "h5", "fw-light")
  p.innerText = message

  return p
}

const generateDrinks = (container, drinks) => {
  container.innerHTML = ""

  drinks.forEach((drink) => {
    const col = document.createElement("div")
    col.classList.add("col-12", "col-md-4")
    col.appendChild(createDrinkCard(drink))
    container.appendChild(col)
  })

  if (drinks.length === 0) {
    const col = document.createElement("div")
    col.classList.add("col")
    col.appendChild(generateEmptyState("No Drinks..."))
    container.appendChild(col)
  }
}

const searchCocktail = async (search) => {
  try {
    const response = search
      ? await getCocktails(search).then(({ drinks }) => drinks)
      : await Promise.all([
          getCocktails("spritz"),
          getCocktails("negroni"),
          getCocktails("gin"),
          getCocktails("margarita"),
        ]).then((all) => all.flatMap(({ drinks }) => drinks))

    if (!response) return []

    response.sort(() => Math.random() - 0.5)
    return response
  } catch (err) {
    console.error(err)
    return []
  }
}

const initCocktails = async (container, spinner, search = null) => {
  showLoading(container, spinner)
  const cocktails = await searchCocktail(search)
  console.log(cocktails)

  generateDrinks(container, cocktails)
  hideLoading(container, spinner)
}

window.onload = async () => {
  const container = document.getElementById("cocktails")
  const searchInput = document.querySelector("#search input")
  const searchButton = document.querySelector("#search button")
  const spinner = document.getElementById("loading-spinner")

  initCocktails(container, spinner)

  searchButton.addEventListener("click", async () => {
    initCocktails(container, spinner, searchInput.value)
  })
}
