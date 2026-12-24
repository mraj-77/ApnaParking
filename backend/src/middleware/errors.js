export function notFound(req,res){ res.status(404).json({message:`Route not found: ${req.method} ${req.path}`}); }
export function errorHandler(err,req,res,next){
  console.error(err);
  if (err.code === 'P2002') return res.status(409).json({message:'A record with this unique value already exists.'});
  if (err.code === 'P2003') return res.status(400).json({message:'Related record does not exist.'});
  if (err.code === '23P01') return res.status(409).json({message:'That slot is already booked for the selected time.'});
  res.status(err.status || 500).json({message:process.env.NODE_ENV==='production'?'Something went wrong.':(err.message||'Internal server error')});
}
