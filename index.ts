import dotenv from '@dotenvx/dotenvx';
import app from './app.js';


dotenv.config();

const port = process.env.PORT || 7000;


app.listen(port, () => {
    console.log(`Darimaid Server is running on port http://localhost:${port}`);
});
