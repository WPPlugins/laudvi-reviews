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
							],
							onChange: function ( v ) {
								props.setAttributes( { layout: v } );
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
