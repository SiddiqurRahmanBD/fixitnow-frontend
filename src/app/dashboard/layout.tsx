import React from 'react'

const DashboardLayout =async (
    {children}:{children: React.ReactNode}
) =>
     {
        const customer = await getMe();
  return (
    <div>
      
    </div>
  )
}

export default DashboardLayout
