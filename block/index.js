/**
 * Laudvi Reviews block (editor side). The block is dynamic: on the page, the plugin's bundled
 * assets/laudvi-reviews.js renders the widget; the editor shows a placeholder and the options.
 */
( function ( blocks, element, blockEditor, components, i18n ) {
	var el = element.createElement;
	var __ = i18n.__;

	blocks.registerBlockType( 'laudvi/review-showcase', {
		edit: function ( props ) {
			var a = props.attributes;
			return el(
				element.Fragment,
				null,
				el(
					blockEditor.InspectorControls,
					null,
					el(
						components.PanelBody,
						{ title: __( 'Display', 'laudvi-reviews' ) },
						el( components.TextControl, {
							label: __( 'Widget key (optional)', 'laudvi-reviews' ),
							help: __( 'To show one of your other Laudvi widgets here, paste its key (Laudvi: Settings → Website widgets). Leave empty to use the key in Settings → Laudvi Reviews.', 'laudvi-reviews' ),
							value: a.key || '',
							onChange: function ( v ) {
								props.setAttributes( { key: ( v || '' ).trim() } );
							},
						} ),
						el( components.SelectControl, {
							label: __( 'Layout', 'laudvi-reviews' ),
							value: a.layout,
							options: [
								{ label: __( 'Default (from Laudvi)', 'laudvi-reviews' ), value: '' },
								{ label: __( 'Badge', 'laudvi-reviews' ), value: 'badge' },
								{ label: __( 'Carousel', 'laudvi-reviews' ), value: 'carousel' },
								{ label: __( 'Grid', 'laudvi-reviews' ), value: 'grid' },
								{ label: __( 'Rating badge (rating, stars and count)', 'laudvi-reviews' ), value: 'rating' },
							],
							onChange: function ( v ) {
								props.setAttributes( { layout: v } );
							},
						} ),
						'rating' === a.layout &&
							el( components.SelectControl, {
								label: __( 'Rating badge style', 'laudvi-reviews' ),
								value: a.style || '',
								options: [
									{ label: __( 'Compact line', 'laudvi-reviews' ), value: '' },
									{ label: __( 'Spotlight card', 'laudvi-reviews' ), value: 'spotlight' },
								],
								onChange: function ( v ) {
									props.setAttributes( { style: v } );
								},
							} ),
						'rating' === a.layout &&
							el( components.SelectControl, {
								label: __( 'When someone clicks it, open', 'laudvi-reviews' ),
								value: a.link || '',
								options: [
									{ label: __( 'Your reviews on Google', 'laudvi-reviews' ), value: '' },
									{ label: __( 'The page to leave a Google review', 'laudvi-reviews' ), value: 'write' },
								],
								onChange: function ( v ) {
									props.setAttributes( { link: v } );
								},
							} ),
						( 'rating' === a.layout || 'badge' === a.layout ) &&
							el( components.SelectControl, {
								label: __( 'Where it appears', 'laudvi-reviews' ),
								help: __( 'Floating keeps it in a bottom corner of the screen as visitors scroll. Visitors can hide it for the page they are on.', 'laudvi-reviews' ),
								value: a.float || '',
								options: [
									{ label: __( 'Here, where the block is', 'laudvi-reviews' ), value: '' },
									{ label: __( 'Floating, bottom right', 'laudvi-reviews' ), value: 'right' },
									{ label: __( 'Floating, bottom left', 'laudvi-reviews' ), value: 'left' },
								],
								onChange: function ( v ) {
									props.setAttributes( { float: v } );
								},
							} ),
						'rating' === a.layout &&
							a.float &&
							el( components.CheckboxControl, {
								label: __( 'Visitors can tap it to see your 3 newest Google reviews', 'laudvi-reviews' ),
								checked: !! a.panel,
								onChange: function ( v ) {
									props.setAttributes( { panel: !! v } );
								},
							} ),
						el( components.RangeControl, {
							label: __( 'Number of reviews', 'laudvi-reviews' ),
							help: __( 'Leave unset to use your Laudvi default.', 'laudvi-reviews' ),
							min: 3,
							max: 12,
							allowReset: true,
							value: a.count || undefined,
							onChange: function ( v ) {
								props.setAttributes( { count: v || 0 } );
							},
						} )
					)
				),
				el(
					'div',
					blockEditor.useBlockProps(),
					el( components.Placeholder, {
						icon: 'star-filled',
						label: __( 'Laudvi Reviews', 'laudvi-reviews' ),
						instructions: __( 'Your Google reviews appear here on the published page. Choose which reviews show, and turn publishing on or off, in your Laudvi account.', 'laudvi-reviews' ),
					} )
				)
			);
		},
		save: function () {
			return null;
		},
	} );
} )( window.wp.blocks, window.wp.element, window.wp.blockEditor, window.wp.components, window.wp.i18n );
