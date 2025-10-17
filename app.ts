import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import errorMiddleware from './src/middlewares/error.middleware';
import connectDB from './src/connection/database';
import userRouter from './src/modules/user/routes/user.routes';
import bookingRouter from './src/modules/booking/routes/booking.routes';
import cleanerRouter from './src/modules/cleaner/routes/cleaner.routes';
import { webhookPaymentSuccess } from './src/modules/booking/controller/booking.controller';
import adminRouter from './src/modules/admin/router/admin.routes';




const app = express();

connectDB();

app.use(helmet());
app.use(cors());
app.post('/api/v1/booking/webhook', express.raw({ type: 'application/json' }), webhookPaymentSuccess);


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send('Hello, You are welcome to the world of Darimaids!');
});

app.use('/api/v1/user', userRouter);
app.use('/api/v1/booking', bookingRouter);
app.use('/api/v1/cleaner', cleanerRouter);
app.use('/api/v1/admin', adminRouter);

app.use((req, res)=>{
  res.status(404).json({message: "Endpoint not found. please, check the url and try again."})
});

app.use(errorMiddleware);



export default app;

