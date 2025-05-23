require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// console.log(process.env.DB_USER);
// console.log(process.env.DB_PASS);

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.2mzifpv.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const recipesCollection = client.db("recipeDB").collection("recipes");

    app.get("/recipes", async (req, res) => {
      const result = await recipesCollection.find().toArray();
      res.send(result);
    });

    app.post("/recipes", async (req, res) => {
      const newRecipe = req.body;
      console.log(newRecipe);
      const result = await recipesCollection.insertOne(newRecipe);
      res.send(result);
    });

    // new recipe add

    app.get("/recipes/:id", async (req, res) => {
      const id = req.params.id;
      const recipe = await recipesCollection.findOne({ _id: new ObjectId(id) });
      res.send(recipe);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );

    app.put("/recipes/:id/like", async (req, res) => {
      const recipeId = req.params.id;
      try {
        
        const recipe = await recipesCollection.findOne({
          _id: new ObjectId(recipeId),
        });

        if (!recipe) return res.status(404).send({ error: "Recipe not found" });

        const currentCount = parseInt(recipe.likeCount) || 0;

        const result = await recipesCollection.updateOne(
          { _id: new ObjectId(recipeId) },
          { $set: { likeCount: currentCount + 1 } }
        );

        res.send(result);
      } catch (error) {
        console.error("Error updating like count:", error);
        res.status(500).send({ error: "Failed to update like count" });
      }
    });

    // top-recipe
    app.get("/top-recipes", async (req, res) => {
      try {
        const result = await recipesCollection
          .find()
          .sort({ likeCount: -1 })
          .limit(6)
          .toArray();
        res.send(result);
      } catch (error) {
        console.error("Failed to fetch top recipes", error);
        res.status(500).send({ error: "Failed to fetch top recipes" });
      }
    });

    // my-recipe
    app.get("/my-recipes", async (req, res) => {
      const userEmail = req.query.email;
      const recipes = await recipesCollection.find({ userEmail }).toArray();
      res.send(recipes);
    });

    app.delete("/recipes/:id", async (req, res) => {
      const id = req.params.id;
      const result = await recipesCollection.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    app.put("/recipes/:id", async (req, res) => {
      const id = req.params.id;
      const updatedRecipe = req.body;
      const result = await recipesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedRecipe }
      );
      res.send(result);
    });
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("biteBloom server is cooking.");
});

app.listen(port, () => {
  console.log(`biteBloom server is running on port ${port}`);
});
