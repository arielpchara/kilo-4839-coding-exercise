# Environment

- I decided to create a Docker Compose setup to make development easier by reducing local configuration requirements

# AI

- I'm using Copilot integrated with VSCode to accelerate coding

# Back-end

- The CSV data is loaded when the server starts
- The reviews are grouped by UUID to make review requests less expensive
- The college names are stored in a list, removing duplications
- Includes a test for the load data function

## Front-end

- The components are specialized
- It is possible to use them in other contexts
- The SearchInput component has debouncing to avoid hitting the API unnecessarily
- I added a dummy element just for better appearance


## Run

```sh
docker compose  -p challenge up -d --build
```

