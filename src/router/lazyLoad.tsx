import React, { Suspense } from 'react'
import { Spin } from 'antd'
import { ComponentType } from 'react';

const lazyLoad = (callback: () => Promise<{default: ComponentType<any>}>): React.ReactNode => {
	const Component = React.lazy(callback);
	
	return (
		<Suspense fallback={<Spin size="large" style={{marginTop: '300px'}} />}>
			<Component />
		</Suspense>
	)
}

export default lazyLoad
