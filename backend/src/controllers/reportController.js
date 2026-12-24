import { prisma } from '../config/db.js';
export async function createReport(req,res,next){
 try{const {parkingId,type,description}=req.body;const report=await prisma.parkingReport.create({data:{userId:req.user.id,parkingId,type,description:description||''}});res.status(201).json({report,message:'Thanks. Your report has been sent to the parking team.'})}catch(e){next(e)}
}
